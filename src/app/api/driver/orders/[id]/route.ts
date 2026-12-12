import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendWhatsAppText, buildShippedMessage, buildOutForDeliveryMessage, buildDeliveredMessage } from '@/lib/whatsapp'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isOwnerEmail } from '@/lib/adminAuth'
import { verifyDriverToken } from '@/lib/driverAuth'
import { sanitizePlainText } from '@/lib/sanitize'

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    const isAdmin = session?.user && ((session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email))
    
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    const { status, note, token } = body

    const driverToken = req.headers.get('x-driver-token') || token || req.nextUrl.searchParams.get('token')
    const isAuthorizedDriver = verifyDriverToken(params.id, driverToken)

    if (!isAdmin && !isAuthorizedDriver) {
      return NextResponse.json({ error: 'Unauthorized: Valid delivery token or admin access required' }, { status: 403 })
    }

    // Only allow updating to delivery-specific statuses
    if (!['shipped', 'out_for_delivery', 'delivered'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status for driver update' }, { status: 400 })
    }

    const order = await prisma.order.findUnique({ where: { id: params.id } })
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    if (!isAdmin && (order.status === 'cancelled' || order.status === 'delivered')) {
      return NextResponse.json(
        { error: `Order is already marked as ${order.status} and cannot be modified by driver` },
        { status: 400 }
      )
    }

    const cleanNote = typeof note === 'string'
      ? sanitizePlainText(note).slice(0, 300).trim()
      : ''

    // Update status
    await prisma.order.update({
      where: { id: params.id },
      data: { status, paymentStatus: status === 'delivered' && order.paymentMode === 'cod' ? 'paid' : order.paymentStatus },
    })

    // Log history
    await prisma.orderStatusHistory.create({
      data: { orderId: params.id, status, note: cleanNote || `Driver updated status to ${status}` },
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
            shopLink: process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in',
          })
        }
        
        if (msg) await sendWhatsAppText({ to: order.customerPhone, body: msg })
      }
    } catch (waError) {
      console.error('Driver WhatsApp notification failed:', waError)
    }

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: 'Failed to update order' }, { status: 500 })
  }
}
