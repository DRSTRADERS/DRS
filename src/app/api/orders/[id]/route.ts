import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendWhatsAppText, buildShippedMessage, buildOutForDeliveryMessage, buildDeliveredMessage } from '@/lib/whatsapp'
import { getDeliveryEstimate } from '@/lib/utils'
import { verifyAdmin, isOwnerEmail } from '@/lib/adminAuth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, statusHistory: { orderBy: { createdAt: 'asc' } }, whatsappLogs: true },
  })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isAdmin = (session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email)
  const isOwner = order.customerEmail === session.user?.email || (Boolean((session.user as any)?.phone) && (session.user as any)?.phone === order.customerPhone)

  if (!isAdmin && !isOwner) {
    return NextResponse.json({ error: 'Forbidden: Access denied to this order' }, { status: 403 })
  }

  return NextResponse.json({ order })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const body = await req.json()
  const { status, note, courierName, trackingNumber, paymentStatus, sendWhatsApp } = body

  const order = await prisma.order.findUnique({ where: { id: params.id } })
  if (!order) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updateData: any = {}
  if (status) updateData.status = status
  if (courierName) updateData.courierName = courierName
  if (trackingNumber) updateData.trackingNumber = trackingNumber
  if (paymentStatus) updateData.paymentStatus = paymentStatus

  const updatedOrder = await prisma.order.update({
    where: { id: params.id },
    data: updateData,
  })

  if (status) {
    await prisma.orderStatusHistory.create({
      data: { orderId: params.id, status, note: note || `Status updated to ${status}` },
    })
  }

  // Send WhatsApp notification
  if (sendWhatsApp && status) {
    const settings = await prisma.siteSettings.findMany({
      where: { key: 'whatsapp_notifications_enabled' },
    })
    const enabled = settings[0]?.value === 'true'

    if (enabled) {
      const trackingLink = `${process.env.NEXT_PUBLIC_APP_URL}/track-order?orderId=${order.orderNumber}`
      const addr = JSON.parse(order.shippingAddr as string)
      let msg = ''

      if (status === 'shipped') {
        msg = buildShippedMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          courierName: courierName || 'Our Courier Partner',
          trackingNumber: trackingNumber || 'N/A',
          trackingLink,
          deliveryEstimate: getDeliveryEstimate('5-7'),
        })
      } else if (status === 'out_for_delivery') {
        msg = buildOutForDeliveryMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          address: `${addr.city}, ${addr.pincode}`,
          trackingLink,
        })
      } else if (status === 'delivered') {
        msg = buildDeliveredMessage({
          customerName: order.customerName,
          orderId: order.orderNumber,
          shopLink: process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.com',
        })
      }

      if (msg) {
        const result = await sendWhatsAppText({ to: order.customerPhone, body: msg })
        await prisma.whatsAppLog.create({
          data: {
            orderId: params.id,
            type: 'customer',
            template: status,
            phone: order.customerPhone,
            status: result.success ? 'sent' : 'failed',
            error: result.error,
          },
        })
      }
    }
  }

  return NextResponse.json({ order: updatedOrder })
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await verifyAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) {
      return NextResponse.json({ success: true, message: 'Order already deleted' })
    }

    // Clean up dependent tables before deleting order
    await prisma.orderStatusHistory.deleteMany({ where: { orderId: params.id } })
    await prisma.whatsAppLog.deleteMany({ where: { orderId: params.id } })
    await prisma.orderItem.deleteMany({ where: { orderId: params.id } })
    await prisma.order.delete({ where: { id: params.id } })

    return NextResponse.json({ success: true, message: 'Order deleted successfully' })
  } catch (error: any) {
    console.error('Error deleting order:', error)
    return NextResponse.json({ error: error?.message || 'Failed to delete order' }, { status: 500 })
  }
}
