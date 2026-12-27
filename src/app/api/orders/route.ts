import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { generateOrderId, parseJSON, sanitizeOrderVariantForStorage } from '@/lib/utils'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { notifyOrderPlaced } from '@/lib/notifications'
import { isOwnerEmail, verifyAdmin } from '@/lib/adminAuth'
import { sanitizePlainText } from '@/lib/sanitize'

const orderRateLimitMap = new Map<string, { count: number; firstOrder: number }>()

function checkOrderRateLimit(key: string): boolean {
  const now = Date.now()
  if (orderRateLimitMap.size > 500) {
    Array.from(orderRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstOrder > 10 * 60 * 1000) orderRateLimitMap.delete(k)
    })
  }
  const record = orderRateLimitMap.get(key)
  if (!record) {
    orderRateLimitMap.set(key, { count: 1, firstOrder: now })
    return true
  }
  if (now - record.firstOrder > 10 * 60 * 1000) {
    orderRateLimitMap.set(key, { count: 1, firstOrder: now })
    return true
  }
  if (record.count >= 10) {
    return false
  }
  record.count++
  return true
}

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { searchParams } = new URL(req.url)
    const status = searchParams.get('status')
    const requestedScope = searchParams.get('scope')
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '20') || 20))

    const sessionEmail = (session.user?.email || '').trim()
    const isAuthVerified = Boolean((session.user as any)?.authVerified)
    const sessionRole = (session.user as any)?.role as string | undefined
    const isAdmin =
      requestedScope === 'all'
        ? await verifyAdmin(req, 'orders')
        : isOwnerEmail(sessionEmail) ||
          (!isAuthVerified && sessionRole === 'worker' ? await verifyAdmin(req, 'orders') : false)
    const includeAllCustomers = isAdmin && requestedScope === 'all'
    const where: any = {}

    // Default to strict personal order scope (customer site /account always passes scope=mine or default)
    // Only return all customers' orders when explicitly requested with scope=all by an authorized admin
    if (!includeAllCustomers) {
      const userId = (session.user as any)?.id as string | undefined
      const dbUser = userId || sessionEmail
        ? await prisma.user.findFirst({
            where: userId
              ? { id: userId }
              : { email: { equals: sessionEmail, mode: 'insensitive' } },
            select: { email: true, phone: true, createdAt: true },
          })
        : null

      const emails = new Set<string>()
      if (sessionEmail && !sessionEmail.toLowerCase().endsWith('@drstraders.local')) {
        emails.add(sessionEmail)
      }
      if (dbUser?.email && !dbUser.email.toLowerCase().endsWith('@drstraders.local')) {
        emails.add(dbUser.email.trim())
      }

      const phoneCandidates = new Set<string>()
      const addPhoneVariants = (raw?: string | null) => {
        if (!raw) return
        const trimmed = raw.trim()
        const digits = trimmed.replace(/\D/g, '')
        if (digits.length >= 10) {
          const last10 = digits.slice(-10)
          if (/^[6-9]\d{9}$/.test(last10) || digits.length >= 10) {
            phoneCandidates.add(trimmed)
            phoneCandidates.add(last10)
            phoneCandidates.add(`+91${last10}`)
            phoneCandidates.add(`91${last10}`)
            phoneCandidates.add(`+91 ${last10}`)
          }
        }
      }

      addPhoneVariants((session.user as any)?.phone)
      addPhoneVariants(dbUser?.phone)
      if (sessionEmail) {
        const syntheticMatch = sessionEmail.match(/^phone_(\d{10})@drstraders\.local$/i)
        if (syntheticMatch) addPhoneVariants(syntheticMatch[1])
      }
      if (dbUser?.email) {
        const syntheticDbMatch = dbUser.email.trim().match(/^phone_(\d{10})@drstraders\.local$/i)
        if (syntheticDbMatch) addPhoneVariants(syntheticDbMatch[1])
      }

      const orClauses: any[] = []
      emails.forEach((em) => {
        orClauses.push({ customerEmail: { equals: em, mode: 'insensitive' } })
      })
      phoneCandidates.forEach((ph) => {
        orClauses.push({ customerPhone: ph })
      })

      where.OR = orClauses.length > 0 ? orClauses : [{ customerEmail: '___none___' }]
      // Unverified password registrations cannot claim pre-signup guest order history
      if (!isAuthVerified && !isAdmin) {
        if (dbUser?.createdAt) {
          where.createdAt = { gte: dbUser.createdAt }
        } else {
          where.OR = [{ customerEmail: '___none___' }]
        }
      }
    }

    if (status) where.status = status

    const orders = await prisma.order.findMany({
      where,
      include: { items: true, statusHistory: { orderBy: { createdAt: 'asc' } } },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: (page - 1) * limit,
    })

    const total =
      page === 1 && orders.length < limit
        ? orders.length
        : await prisma.order.count({ where })

    return NextResponse.json(
      { orders, total, page, limit },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (err) {
    console.error('[Orders GET Error]:', err)
    return NextResponse.json(
      { error: 'Unable to load orders right now. Please try again.' },
      { status: 503, headers: { 'Retry-After': '2', 'Cache-Control': 'no-store' } }
    )
  } finally {
    await releaseIdlePrisma()
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: 'Order must contain at least one item' }, { status: 400 })
    }

    if (!body.customerName || !body.customerPhone || !body.shippingAddr) {
      return NextResponse.json({ error: 'Missing required customer delivery information' }, { status: 400 })
    }

    // Rate Limiting on Order Creation (Per IP & Phone Number)
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    const phoneKey = (body.customerPhone || '').toString().replace(/[^0-9]/g, '')
    if (!checkOrderRateLimit(clientIp) || (phoneKey && !checkOrderRateLimit(phoneKey))) {
      return NextResponse.json({ 
        error: 'Too many order requests. Please wait a few moments before trying again.' 
      }, { status: 429 })
    }

    // Sanitize customer contact details (+ link signed-in account email fallback if blank)
    const session = await getServerSession(authOptions)
    const sessionEmail =
      session?.user?.email && !session.user.email.toLowerCase().endsWith('@drstraders.local')
        ? session.user.email.trim()
        : null
    const cleanCustomerName = sanitizePlainText(body.customerName || '').slice(0, 100).trim()
    const cleanCustomerPhone = (body.customerPhone || '').toString().replace(/[^0-9+ ]/g, '').slice(0, 20).trim()
    const cleanCustomerEmail = body.customerEmail
      ? sanitizePlainText(body.customerEmail).slice(0, 150).trim()
      : sessionEmail
    const cleanGstNumber = body.gstNumber ? sanitizePlainText(body.gstNumber).slice(0, 25).trim() : null

    // Sanitize shipping address
    const rawAddr = body.shippingAddr || {}
    const cleanShippingAddr = {
      name: sanitizePlainText(rawAddr.name || cleanCustomerName).slice(0, 100).trim(),
      phone: sanitizePlainText(rawAddr.phone || cleanCustomerPhone).slice(0, 20).trim(),
      line1: sanitizePlainText(rawAddr.line1 || '').slice(0, 200).trim(),
      line2: sanitizePlainText(rawAddr.line2 || '').slice(0, 200).trim(),
      city: sanitizePlainText(rawAddr.city || '').slice(0, 100).trim(),
      state: sanitizePlainText(rawAddr.state || '').slice(0, 100).trim(),
      pincode: sanitizePlainText(rawAddr.pincode || '').replace(/[^0-9]/g, '').slice(0, 10).trim(),
      landmark: sanitizePlainText(rawAddr.landmark || '').slice(0, 100).trim(),
    }

    if (cleanCustomerPhone.replace(/[^0-9]/g, '').length < 10) {
      return NextResponse.json(
        { error: 'Please enter a valid 10-digit mobile number' },
        { status: 400 }
      )
    }

    if (!cleanShippingAddr.line1 || !cleanShippingAddr.city || !cleanShippingAddr.state || !/^\d{6}$/.test(cleanShippingAddr.pincode)) {
      return NextResponse.json(
        { error: 'Complete shipping address including city, state, and 6-digit pincode is required' },
        { status: 400 }
      )
    }

    // 1. Fetch site settings for verified shipping fees
    const settings = await prisma.siteSettings.findMany({
      where: {
        key: {
          in: [
            'shipping_standard_fee',
            'shipping_express_fee',
            'shipping_free_above',
            'cod_enabled',
            'whatsapp_notifications_enabled',
            'whatsapp_owner_number',
            'shipping_standard_days',
          ],
        },
      },
    })
    const settingsMap = Object.fromEntries(settings.map(s => [s.key, s.value]))
    const standardFee = parseFloat(settingsMap.shipping_standard_fee || '79')
    const expressFee = parseFloat(settingsMap.shipping_express_fee || '149')
    const freeAbove = parseFloat(settingsMap.shipping_free_above || '999')

    if (body.paymentMode === 'cod' && settingsMap.cod_enabled === 'false') {
      return NextResponse.json({ error: 'Cash on Delivery is currently disabled. Please pay online.' }, { status: 400 })
    }

    // 2. Cryptographically / Server-side recalculate and verify all product prices
    let verifiedSubtotal = 0
    const verifiedItems: Array<{
      productId: string
      title: string
      image: string
      variant: any
      price: number
      quantity: number
      total: number
    }> = []

    for (const clientItem of body.items) {
      if (!clientItem || typeof clientItem.productId !== 'string' || !clientItem.productId.trim()) {
        return NextResponse.json({ error: 'Invalid product item in order' }, { status: 400 })
      }
      const dbProduct = await prisma.product.findUnique({
        where: { id: clientItem.productId }
      })

      if (!dbProduct || !dbProduct.isActive) {
        return NextResponse.json({ error: `Product "${clientItem.title || 'Unknown'}" is unavailable` }, { status: 400 })
      }

      // Check stock
      const quantity = Math.min(100, Math.max(1, parseInt(clientItem.quantity) || 1))
      if (dbProduct.stock < quantity) {
        return NextResponse.json({ error: `Insufficient stock for "${dbProduct.title}"` }, { status: 400 })
      }

      // Determine verified price & stock (base product vs variant)
      let verifiedPrice = dbProduct.price
      let verifiedVariant: any = null
      let matchedVariantIndex = -1
      if (clientItem.variant) {
        const parsedClientVar = typeof clientItem.variant === 'string'
          ? parseJSON<any>(clientItem.variant, null)
          : clientItem.variant
        const variants = parseJSON<any[]>(dbProduct.variants, [])
        matchedVariantIndex = variants.findIndex(v =>
          JSON.stringify(v) === (typeof clientItem.variant === 'string' ? clientItem.variant : JSON.stringify(clientItem.variant)) ||
          (parsedClientVar && (
            (v.label && v.label === parsedClientVar.label) ||
            (v.color && v.color === parsedClientVar.color) ||
            (v.packSize && v.packSize === parsedClientVar.packSize)
          ))
        )
        if (variants.length > 0 && matchedVariantIndex === -1) {
          return NextResponse.json(
            { error: `Selected option for "${dbProduct.title}" is no longer available. Please refresh your bag.` },
            { status: 400 }
          )
        }
        const matchedVariant = matchedVariantIndex >= 0 ? variants[matchedVariantIndex] : null
        if (matchedVariant) {
          verifiedVariant = matchedVariant
          if (matchedVariant.stock !== undefined && matchedVariant.stock !== null && Number(matchedVariant.stock) < quantity) {
            return NextResponse.json({ error: `Insufficient stock for selected option of "${dbProduct.title}"` }, { status: 400 })
          }
          if (matchedVariant.price !== undefined && matchedVariant.price !== null && !Number.isNaN(Number(matchedVariant.price)) && Number(matchedVariant.price) > 0) {
            verifiedPrice = Number(matchedVariant.price)
          }
        }
      }

      const sanitizedImages = sanitizeProductImages(dbProduct.id, dbProduct.images, dbProduct.updatedAt)
      const sanitizedVariants = sanitizeProductVariants(dbProduct.id, dbProduct.variants, dbProduct.updatedAt)
      const sanitizedMatchedVariant = matchedVariantIndex >= 0 ? sanitizedVariants[matchedVariantIndex] : null
      const serverImage =
        (Array.isArray(sanitizedMatchedVariant?.images) && typeof sanitizedMatchedVariant.images[0] === 'string' && sanitizedMatchedVariant.images[0]) ||
        (typeof sanitizedMatchedVariant?.image === 'string' && sanitizedMatchedVariant.image) ||
        (typeof sanitizedImages[0] === 'string' ? sanitizedImages[0] : '/images/placeholder.jpg')

      const itemTotal = verifiedPrice * quantity
      verifiedSubtotal += itemTotal

      verifiedItems.push({
        productId: dbProduct.id,
        title: dbProduct.title,
        image: serverImage,
        variant: sanitizeOrderVariantForStorage(verifiedVariant),
        price: verifiedPrice,
        quantity,
        total: itemTotal,
      })
    }

    // 3. Server-side calculate shipping fee (respects Express vs Standard)
    const isExpress = body.shippingMethod === 'express'
    const verifiedShippingFee = isExpress ? expressFee : (verifiedSubtotal >= freeAbove ? 0 : standardFee)

    // 4. Server-side validate coupon code (including maxUses enforcement)
    let verifiedDiscount = 0
    let verifiedCouponCode: string | null = null
    let verifiedCouponMaxUses: number | null = null

    if (body.couponCode && typeof body.couponCode === 'string') {
      const coupon = await prisma.coupon.findUnique({
        where: { code: body.couponCode.toUpperCase().trim() }
      })
      const withinUsageLimit = !coupon?.maxUses || coupon.usedCount < coupon.maxUses
      if (coupon && coupon.isActive && withinUsageLimit && (!coupon.expiresAt || new Date(coupon.expiresAt) > new Date())) {
        if (!coupon.minOrder || verifiedSubtotal >= coupon.minOrder) {
          verifiedCouponCode = coupon.code
          verifiedCouponMaxUses = coupon.maxUses ?? null
          if (coupon.type === 'percentage') {
            verifiedDiscount = Math.min(verifiedSubtotal, Math.round((verifiedSubtotal * coupon.value) / 100))
          } else {
            verifiedDiscount = Math.min(verifiedSubtotal, Math.round(coupon.value))
          }
        }
      }
    }

    // 5. Final verified grand total
    const verifiedTotal = Math.max(0, verifiedSubtotal + verifiedShippingFee - verifiedDiscount)
    
    // Fraud Prevention: Cash On Delivery Safety Cap
    if (body.paymentMode === 'cod' && verifiedTotal > 15000) {
      return NextResponse.json({
        error: 'Cash on Delivery is limited to orders up to ₹15,000 for order security. Please select Online Payment (UPI / Cards / Net Banking).'
      }, { status: 400 })
    }

    const orderNumber = generateOrderId()

    // 6. Atomically create order, decrement stock (with gte guard), and increment coupon usage
    const order = await prisma.$transaction(async (tx) => {
      for (const item of verifiedItems) {
        const updated = await tx.product.updateMany({
          where: { id: item.productId, stock: { gte: item.quantity }, isActive: true },
          data: { stock: { decrement: item.quantity } },
        })
        if (updated.count === 0) {
          throw new Error(`INSUFFICIENT_STOCK:${item.title}`)
        }
        if (item.variant) {
          const parsedVar = parseJSON<any>(item.variant, null)
          const fresh = await tx.product.findUnique({
            where: { id: item.productId },
            select: { variants: true },
          })
          const variantsList = parseJSON<any[]>(fresh?.variants, [])
          const vIdx = variantsList.findIndex((v) =>
            JSON.stringify(v) === item.variant ||
            (parsedVar && (
              (v.label && v.label === parsedVar.label) ||
              (v.color && v.color === parsedVar.color) ||
              (v.packSize && v.packSize === parsedVar.packSize)
            ))
          )
          if (vIdx >= 0 && variantsList[vIdx].stock !== undefined && variantsList[vIdx].stock !== null) {
            const currentVarStock = Number(variantsList[vIdx].stock)
            if (currentVarStock < item.quantity) {
              throw new Error(`INSUFFICIENT_STOCK:${item.title}`)
            }
            variantsList[vIdx] = { ...variantsList[vIdx], stock: Math.max(0, currentVarStock - item.quantity) }
            await tx.product.update({
              where: { id: item.productId },
              data: { variants: JSON.stringify(variantsList) },
            })
          }
        }
      }

      if (verifiedCouponCode) {
        const couponUpdated = await tx.coupon.updateMany({
          where:
            verifiedCouponMaxUses !== null
              ? { code: verifiedCouponCode, isActive: true, usedCount: { lt: verifiedCouponMaxUses } }
              : { code: verifiedCouponCode, isActive: true },
          data: { usedCount: { increment: 1 } },
        })
        if (couponUpdated.count === 0) {
          throw new Error('COUPON_LIMIT_EXCEEDED')
        }
      }

      return tx.order.create({
        data: {
          orderNumber,
          customerName: cleanCustomerName,
          customerPhone: cleanCustomerPhone,
          customerEmail: cleanCustomerEmail,
          shippingAddr: JSON.stringify(cleanShippingAddr),
          subtotal: verifiedSubtotal,
          shippingFee: verifiedShippingFee,
          discount: verifiedDiscount,
          total: verifiedTotal,
          couponCode: verifiedCouponCode,
          paymentMode: body.paymentMode === 'cod' ? 'cod' : 'razorpay',
          paymentStatus: 'pending',
          gstInvoice: Boolean(body.gstInvoice),
          gstNumber: cleanGstNumber,
          items: {
            create: verifiedItems,
          },
          statusHistory: {
            create: [{ status: 'placed', note: 'Order placed successfully' }],
          },
        },
        include: { items: true },
      })
    })

    // 7. Revalidate product stock, orders, and coupons caches across Admin & Customer panels
    try {
      const { revalidatePath } = await import('next/cache')
      revalidatePath('/')
      revalidatePath('/sarees')
      revalidatePath('/account')
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath('/admin/products')
      revalidatePath('/admin/coupons')
    } catch {}

    // 8. Trigger Multi-Channel Notifications (bounded wait so Vercel serverless doesn't freeze mid-send)
    await Promise.race([
      notifyOrderPlaced({
        id: order.id,
        orderNumber: order.orderNumber,
        customerName: cleanCustomerName,
        customerPhone: cleanCustomerPhone,
        customerEmail: cleanCustomerEmail,
        shippingAddr: cleanShippingAddr,
        items: verifiedItems,
        subtotal: verifiedSubtotal,
        shippingFee: verifiedShippingFee,
        discount: verifiedDiscount,
        total: verifiedTotal,
        paymentMode: order.paymentMode,
        paymentStatus: order.paymentStatus,
      }).catch(notifErr => console.error('[Orders API] Notification dispatch error:', notifErr)),
      new Promise((resolve) => setTimeout(resolve, 3500)),
    ])

    return NextResponse.json({ order }, { status: 201 })
  } catch (error: any) {
    if (error?.message === 'COUPON_LIMIT_EXCEEDED') {
      return NextResponse.json({ error: 'This coupon code has just reached its maximum usage limit.' }, { status: 400 })
    }
    if (typeof error?.message === 'string' && error.message.startsWith('INSUFFICIENT_STOCK:')) {
      const title = error.message.replace('INSUFFICIENT_STOCK:', '')
      return NextResponse.json({ error: `Insufficient stock for "${title}"` }, { status: 400 })
    }
    console.error('Order Creation Security Error:', error)
    return NextResponse.json({ error: 'Failed to process order securely' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
