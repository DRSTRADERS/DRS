import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendWhatsAppText, buildShippedMessage, buildOutForDeliveryMessage, buildDeliveredMessage } from '@/lib/whatsapp'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  // No getServerSession here! The CUID (params.id) acts as a secure unguessable token for drivers.
  
  try {
    const body = await req.json()
    const { status, note } = body

    // Only allow updating to delivery-specific statuses
    if (!['shipped', 'out_for_delivery', 'delivered'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status for driver update' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    // Update status
    await prisma.order.update({
      where: { id: params.id },
      data: { status, paymentStatus: status === 'delivered' && order.paymentMode === 'cod' ? 'paid' : order.paymentStatus },
    })

    // Log history
    await prisma.orderStatusHistory.create({
      data: { orderId: params.id, status, note: note || `Driver updated status to ${status}` },
    })

    // Try to send WhatsApp notification if enabled
    try {
      const settings = await prisma.siteSettings.findMany({
        where: { key: 'whatsapp_notifications_enabled' },
      })
      if (settings[0]?.value === 'true' && order.customerPhone) {
        let msg = ''
        const trackingLink = `${process.env.NEXT_PUBLIC_APP_URL || ''}/track-order?orderId=${order.orderNumber}`
        if (status === 'shipped') {
          msg = buildShippedMessage({
            customerName: order.customerName,
            orderId: order.orderNumber,
            courierName: 'DRS Logistics',
            trackingNumber: order.trackingNumber || order.orderNumber,
            trackingLink,
            deliveryEstimate: '3-5 business days',
          })
        }
        if (status === 'out_for_delivery') {
          msg = buildOutForDeliveryMessage({
            customerName: order.customerName,
            orderId: order.orderNumber,
            address: 'Your shipping address',
            trackingLink,
          })
        }
        if (status === 'delivered') {
          msg = buildDeliveredMessage({
            customerName: order.customerName,
            orderId: order.orderNumber,
            shopLink: process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.com',
          })
        }
        
        if (msg) await sendWhatsAppText({ to: order.customerPhone, body: msg })
      }
    } catch (waError) {
      console.error('Driver WhatsApp notification failed:', waError)
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update order' }, { status: 500 })
  }
}
