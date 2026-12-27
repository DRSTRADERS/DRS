import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendWhatsAppText, buildOutForDeliveryMessage } from '@/lib/whatsapp'
import { notifyOrderShipped, notifyOrderDelivered } from '@/lib/notifications'
import { verifyAdmin } from '@/lib/adminAuth'
import { revalidatePath } from 'next/cache'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const isAdmin = await verifyAdmin(req, 'orders')

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: true,
        statusHistory: { orderBy: { createdAt: 'asc' } },
        ...(isAdmin ? { whatsappLogs: true } : {}),
      },
    })
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const sessionEmail = (session.user?.email || '').trim().toLowerCase()
    const orderEmail = (order.customerEmail || '').trim().toLowerCase()
    const sessionDigits = String((session.user as any)?.phone || '').replace(/[^0-9]/g, '').slice(-10)
    const orderDigits = (order.customerPhone || '').replace(/[^0-9]/g, '').slice(-10)
    const isOwner =
      (Boolean(sessionEmail) && Boolean(orderEmail) && sessionEmail === orderEmail) ||
      (sessionDigits.length === 10 && orderDigits.length === 10 && sessionDigits === orderDigits)

    if (!isAdmin && !isOwner) {
      return NextResponse.json({ error: 'Forbidden: Access denied to this order' }, { status: 403 })
    }

    // Prevent unverified password registrations from claiming pre-signup guest orders
    if (!isAdmin && !(session.user as any)?.authVerified) {
      const dbUser = await prisma.user.findFirst({
        where: (session.user as any)?.id
          ? { id: (session.user as any).id }
          : { email: { equals: sessionEmail, mode: 'insensitive' } },
        select: { createdAt: true },
      })
      if (!dbUser?.createdAt || order.createdAt < dbUser.createdAt) {
        return NextResponse.json({ error: 'Forbidden: Access denied to this order' }, { status: 403 })
      }
    }

    return NextResponse.json(
      { order },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (err) {
    console.error('[Order GET Error]:', err)
    return NextResponse.json({ error: 'Failed to load order details' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!await verifyAdmin(req, 'orders')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    const { status, note, courierName, trackingNumber, paymentStatus, sendWhatsApp } = body

    const ALLOWED_STATUSES = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']
    const ALLOWED_PAYMENT_STATUSES = ['pending', 'paid', 'failed', 'refunded']
    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json({ error: 'Invalid order status' }, { status: 400 })
    }
    if (paymentStatus !== undefined && !ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
      return NextResponse.json({ error: 'Invalid payment status' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const updateData: any = {}
    if (status) updateData.status = status
    if (typeof courierName === 'string' && courierName.trim()) {
      updateData.courierName = courierName.trim()
    }
    if (typeof trackingNumber === 'string' && trackingNumber.trim()) {
      updateData.trackingNumber = trackingNumber.trim()
    }
    if (paymentStatus) updateData.paymentStatus = paymentStatus

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: updateData,
      include: { statusHistory: { orderBy: { createdAt: 'asc' } } },
    })

    if (status) {
      await prisma.orderStatusHistory.create({
        data: { orderId: params.id, status, note: note || `Status updated to ${status}` },
      })
    }

    // Trigger Multi-Channel Notifications (WhatsApp + SMS + Email) unless sendWhatsApp === false
    if (status && sendWhatsApp !== false) {
      let notifPromise: Promise<unknown> | null = null
      if (status === 'shipped') {
        notifPromise = notifyOrderShipped(updatedOrder as any, {
          courierName: updatedOrder.courierName || courierName || 'Our Courier Partner',
          trackingNumber: updatedOrder.trackingNumber || trackingNumber || 'N/A',
        }).catch(err => console.error('[Orders API] Shipped notification error:', err))
      } else if (status === 'delivered') {
        notifPromise = notifyOrderDelivered(updatedOrder as any).catch(err =>
          console.error('[Orders API] Delivered notification error:', err)
        )
      } else if (status === 'out_for_delivery') {
        const trackingLink = `${process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'}/track-order?orderId=${updatedOrder.orderNumber}`
        let addr = updatedOrder.shippingAddr as any
        try { if (typeof addr === 'string') addr = JSON.parse(addr) } catch {}
        const msg = buildOutForDeliveryMessage({
          customerName: updatedOrder.customerName,
          orderId: updatedOrder.orderNumber,
          address: `${addr?.city || ''}, ${addr?.pincode || ''}`,
          trackingLink,
        })
        notifPromise = sendWhatsAppText({ to: updatedOrder.customerPhone, body: msg }).catch(() => {})
      }
      if (notifPromise) {
        await Promise.race([notifPromise, new Promise((r) => setTimeout(r, 3500))])
      }
    }

    try {
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath(`/admin/orders/${params.id}`)
      revalidatePath('/account')
      revalidatePath('/track-order')
    } catch {}

    return NextResponse.json({ order: updatedOrder })
  } catch (err) {
    console.error('[Order PATCH Error]:', err)
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdmin(req, 'orders')) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) {
      return NextResponse.json({ success: true, message: 'Order already deleted' })
    }

    // Clean up dependent tables atomically before deleting order
    await prisma.$transaction([
      prisma.orderStatusHistory.deleteMany({ where: { orderId: params.id } }),
      prisma.whatsAppLog.deleteMany({ where: { orderId: params.id } }),
      prisma.orderItem.deleteMany({ where: { orderId: params.id } }),
      prisma.order.delete({ where: { id: params.id } }),
    ])

    try {
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath('/account')
      revalidatePath('/track-order')
    } catch {}

    return NextResponse.json({ success: true, message: 'Order deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting order:', error)
    return NextResponse.json({ error: 'Failed to delete order' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
