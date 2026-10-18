import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const orderId = searchParams.get('orderId')
  const phone = searchParams.get('phone')

  if (!orderId || !orderId.trim()) {
    return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
  }

  const cleanOrderId = orderId.trim()
  const cleanPhone = phone ? phone.trim().replace(/[^0-9]/g, '') : null

  const order = await prisma.order.findFirst({
    where: {
      OR: [
        { orderNumber: cleanOrderId },
        { orderNumber: cleanOrderId.toUpperCase() },
        { id: cleanOrderId },
      ],
      ...(cleanPhone ? {
        OR: [
          { customerPhone: cleanPhone },
          { customerPhone: cleanPhone.slice(-10) },
          { customerPhone: `+91${cleanPhone.slice(-10)}` },
        ]
      } : {}),
    },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!order) {
    return NextResponse.json({ 
      error: 'Order not found. Please double-check your Order ID or contact support on WhatsApp.' 
    }, { status: 404 })
  }

  return NextResponse.json({
    order: {
      orderNumber: order.orderNumber,
      customerName: order.customerName,
      customerPhone: order.customerPhone.replace(/.(?=.{4})/g, '*'),
      status: order.status,
      courierName: order.courierName,
      trackingNumber: order.trackingNumber,
      total: order.total,
      paymentMode: order.paymentMode,
      createdAt: order.createdAt,
      statusHistory: order.statusHistory,
      items: order.items.map(i => ({
        title: i.title,
        variant: i.variant,
        quantity: i.quantity,
        total: i.total,
      })),
    },
  })
}
