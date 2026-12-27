import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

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
  try {
    const clientIp = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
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

    const session = await getServerSession(authOptions)
    const isAdmin = await verifyAdmin(req, 'orders')
    const sessionEmail = (session?.user?.email || '').trim().toLowerCase()
    const orderEmail = (order.customerEmail || '').trim().toLowerCase()
    const sessionDigits = String((session?.user as any)?.phone || '').replace(/[^0-9]/g, '').slice(-10)
    const orderDigits = (order.customerPhone || '').replace(/[^0-9]/g, '').slice(-10)
    const isOwner = Boolean(
      session?.user && (
        (sessionEmail && orderEmail && sessionEmail === orderEmail) ||
        (sessionDigits.length === 10 && orderDigits.length === 10 && sessionDigits === orderDigits)
      )
    )
    const phoneVerified = Boolean(phone10 && phone10.length === 10 && orderDigits === phone10)
    const canViewDetails = isAdmin || isOwner || phoneVerified

    return NextResponse.json(
      {
        order: {
          orderNumber: order.orderNumber,
          redacted: !canViewDetails,
          customerName: canViewDetails ? order.customerName : undefined,
          customerPhone: canViewDetails ? order.customerPhone.replace(/.(?=.{4})/g, '*') : undefined,
          status: order.status,
          courierName: canViewDetails ? order.courierName : undefined,
          trackingNumber: canViewDetails ? order.trackingNumber : undefined,
          total: canViewDetails ? order.total : undefined,
          paymentMode: canViewDetails ? order.paymentMode : undefined,
          createdAt: order.createdAt,
          statusHistory: canViewDetails
            ? order.statusHistory
            : order.statusHistory.map((h) => ({ status: h.status, createdAt: h.createdAt })),
          items: canViewDetails
            ? order.items.map((i) => ({
                title: i.title,
                variant: i.variant,
                quantity: i.quantity,
                total: i.total,
              }))
            : [],
        },
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (err) {
    console.error('[Track GET Error]:', err)
    return NextResponse.json({ error: 'Unable to track order right now' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
