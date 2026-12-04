import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

const trackRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkTrackRateLimit(ip: string): boolean {
  const now = Date.now()
  if (trackRateLimitMap.size > 500) {
    Array.from(trackRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 5 * 60 * 1000) trackRateLimitMap.delete(k)
    })
  }
  const rec = trackRateLimitMap.get(ip)
  if (!rec || now - rec.firstAttempt > 5 * 60 * 1000) {
    trackRateLimitMap.set(ip, { count: 1, firstAttempt: now })
    return true
  }
  if (rec.count >= 30) return false
  rec.count++
  return true
}

export async function GET(req: NextRequest) {
  const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!checkTrackRateLimit(clientIp)) {
    return NextResponse.json(
      { error: 'Too many tracking requests. Please wait a minute before trying again.' },
      { status: 429 }
    )
  }

  const { searchParams } = new URL(req.url)
  const orderId = searchParams.get('orderId')
  const phone = searchParams.get('phone')

  if (!orderId || !orderId.trim()) {
    return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
  }

  const cleanOrderId = orderId.trim()
  const cleanPhone = phone ? phone.trim().replace(/[^0-9]/g, '') : null
  const phone10 = cleanPhone && cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone

  const andConditions: any[] = [
    {
      OR: [
        { orderNumber: cleanOrderId },
        { orderNumber: cleanOrderId.toUpperCase() },
        { id: cleanOrderId },
      ],
    },
  ]

  if (phone10) {
    andConditions.push({
      OR: [
        { customerPhone: cleanPhone },
        { customerPhone: phone10 },
        { customerPhone: `+91${phone10}` },
        { customerPhone: `91${phone10}` },
      ],
    })
  }

  const order = await prisma.order.findFirst({
    where: { AND: andConditions },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  })

  if (!order) {
    return NextResponse.json(
      {
        error: 'Order not found. Please double-check your Order ID or contact support on WhatsApp.',
      },
      { status: 404 }
    )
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
      items: order.items.map((i) => ({
        title: i.title,
        variant: i.variant,
        quantity: i.quantity,
        total: i.total,
      })),
    },
  })
}
