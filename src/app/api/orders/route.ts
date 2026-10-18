import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateOrderId, getDeliveryEstimate, parseJSON } from '@/lib/utils'
import { sendWhatsAppText, buildOrderConfirmationMessage, buildOwnerAlertMessage } from '@/lib/whatsapp'
import { isOwnerEmail } from '@/lib/adminAuth'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const status = searchParams.get('status')
  const page = parseInt(searchParams.get('page') || '1')
  const limit = parseInt(searchParams.get('limit') || '20')

  const isAdmin = (session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email)
  const where: any = {}
  
  // Non-admins can only see their own orders (IDOR protection)
  if (!isAdmin) {
    const userEmail = session.user?.email
    const userPhone = (session.user as any)?.phone
    where.OR = [
      { customerEmail: userEmail || '___none___' },
      ...(userPhone ? [{ customerPhone: userPhone }] : [])
    ]
  }

  if (status) where.status = status

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: { items: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
    }),
    prisma.order.count({ where }),
  ])

  return NextResponse.json({ orders, total, page, limit })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one item' }, { status: 400 })
    }

    if (!body.customerName || !body.customerPhone || !body.shippingAddr) {
      return NextResponse.json({ error: 'Missing required customer delivery information' }, { status: 400 })
    }

    // 1. Fetch site settings for verified shipping fees
    const settings = await prisma.siteSettings.findMany({
      where: { key: { in: ['shipping_standard_fee', 'shipping_free_above', 'whatsapp_notifications_enabled', 'whatsapp_owner_number', 'shipping_standard_days'] } },
    })
    const settingsMap = Object.fromEntries(settings.map(s => [s.key, s.value]))
    const standardFee = parseFloat(settingsMap.shipping_standard_fee || '79')
    const freeAbove = parseFloat(settingsMap.shipping_free_above || '999')

    // 2. Cryptographically / Server-side recalculate and verify all product prices
    let verifiedSubtotal = 0
    const verifiedItems = []

    for (const clientItem of body.items) {
      const dbProduct = await prisma.product.findUnique({
        where: { id: clientItem.productId }
      })

      if (!dbProduct || !dbProduct.isActive) {
        return NextResponse.json({ error: `Product "${clientItem.title || 'Unknown'}" is unavailable` }, { status: 400 })
      }

      // Check stock
      const quantity = Math.max(1, parseInt(clientItem.quantity) || 1)
      if (dbProduct.stock < quantity) {
        return NextResponse.json({ error: `Insufficient stock for "${dbProduct.title}"` }, { status: 400 })
      }

      // Determine verified price (base product vs variant)
      let verifiedPrice = dbProduct.price
      if (clientItem.variant) {
        const variants = parseJSON<any[]>(dbProduct.variants, [])
        const matchedVariant = variants.find(v => 
          JSON.stringify(v) === (typeof clientItem.variant === 'string' ? clientItem.variant : JSON.stringify(clientItem.variant)) ||
          (v.label && (v.label === clientItem.variant.label || v.color === clientItem.variant.color))
        )
        if (matchedVariant && matchedVariant.price) {
          verifiedPrice = matchedVariant.price
        }
      }

      const itemTotal = verifiedPrice * quantity
      verifiedSubtotal += itemTotal

      verifiedItems.push({
        productId: dbProduct.id,
        title: dbProduct.title,
        image: clientItem.image || parseJSON<string[]>(dbProduct.images, [])[0] || '',
        variant: typeof clientItem.variant === 'object' ? JSON.stringify(clientItem.variant) : clientItem.variant,
        price: verifiedPrice,
        quantity,
        total: itemTotal,
      })
    }

    // 3. Server-side calculate shipping fee
    const verifiedShippingFee = verifiedSubtotal >= freeAbove ? 0 : standardFee

    // 4. Server-side validate coupon code
    let verifiedDiscount = 0
    let verifiedCouponCode: string | null = null

    if (body.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: body.couponCode.toUpperCase().trim() }
      })
      if (coupon && coupon.isActive && (!coupon.expiresAt || new Date(coupon.expiresAt) > new Date())) {
        if (!coupon.minOrder || verifiedSubtotal >= coupon.minOrder) {
          verifiedCouponCode = coupon.code
          if (coupon.type === 'percentage') {
            verifiedDiscount = (verifiedSubtotal * coupon.value) / 100
          } else {
            verifiedDiscount = coupon.value
          }
        }
      }
    }

    // 5. Final verified grand total
    const verifiedTotal = Math.max(0, verifiedSubtotal + verifiedShippingFee - verifiedDiscount)
    const orderNumber = generateOrderId()

    // 6. Create order with server-verified prices
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName: body.customerName.trim(),
        customerPhone: body.customerPhone.trim(),
        customerEmail: body.customerEmail ? body.customerEmail.trim() : null,
        shippingAddr: JSON.stringify(body.shippingAddr),
        subtotal: verifiedSubtotal,
        shippingFee: verifiedShippingFee,
        discount: verifiedDiscount,
        total: verifiedTotal,
        couponCode: verifiedCouponCode,
        paymentMode: body.paymentMode === 'cod' ? 'cod' : 'razorpay',
        paymentStatus: 'pending',
        gstInvoice: Boolean(body.gstInvoice),
        gstNumber: body.gstNumber ? body.gstNumber.trim() : null,
        items: {
          create: verifiedItems,
        },
        statusHistory: {
          create: [{ status: 'placed', note: 'Order placed successfully' }],
        },
      },
      include: { items: true },
    })

    // 7. Decrement product stock safely
    for (const item of verifiedItems) {
      await prisma.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      })
    }

    // 8. Trigger WhatsApp notifications if enabled
    if (settingsMap.whatsapp_notifications_enabled === 'true') {
      const addr = body.shippingAddr
      const itemsSummary = verifiedItems.map(i => `${i.title} x${i.quantity}`).join(', ')
      const trackingLink = `${process.env.NEXT_PUBLIC_APP_URL}/track-order?orderId=${orderNumber}`
      const deliveryEstimate = getDeliveryEstimate(settingsMap.shipping_standard_days)

      // Customer notification
      const customerMsg = buildOrderConfirmationMessage({
        customerName: body.customerName,
        orderId: orderNumber,
        itemsSummary,
        total: verifiedTotal,
        city: addr.city,
        pincode: addr.pincode,
        deliveryEstimate,
        trackingLink,
      })

      const customerResult = await sendWhatsAppText({ to: body.customerPhone, body: customerMsg })
      await prisma.whatsAppLog.create({
        data: {
          orderId: order.id,
          type: 'customer',
          template: 'order_confirmation',
          phone: body.customerPhone,
          status: customerResult.success ? 'sent' : 'failed',
          error: customerResult.error,
        },
      })

      // Owner notification
      const ownerMsg = buildOwnerAlertMessage({
        orderId: orderNumber,
        customerName: body.customerName,
        customerPhone: body.customerPhone,
        itemsSummary,
        total: verifiedTotal,
        paymentMode: order.paymentMode,
        city: addr.city,
        pincode: addr.pincode,
      })

      const ownerNumber = settingsMap.whatsapp_owner_number || process.env.OWNER_WHATSAPP || '916374966736'
      const ownerResult = await sendWhatsAppText({ to: ownerNumber, body: ownerMsg })
      await prisma.whatsAppLog.create({
        data: {
          orderId: order.id,
          type: 'owner',
          template: 'owner_alert',
          phone: ownerNumber,
          status: ownerResult.success ? 'sent' : 'failed',
          error: ownerResult.error,
        },
      })
    }

    return NextResponse.json({ order }, { status: 201 })
  } catch (error: any) {
    console.error('Order Creation Security Error:', error)
    return NextResponse.json({ error: 'Failed to process order securely' }, { status: 500 })
  }
}
