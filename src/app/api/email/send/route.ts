import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import {
  sendEmail,
  sendOrderConfirmationEmail,
  sendOrderShippedEmail,
  sendOrderDeliveredEmail,
  sendOwnerOrderAlertEmail,
  sendContactFormEmail,
  sendOtpEmail,
  isEmailConfigured,
} from '@/lib/email'
import { prisma } from '@/lib/prisma'
import { isOwnerEmail } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

function verifyInternalSecret(provided: string | null, expected?: string): boolean {
  if (!provided || !expected) return false
  const a = Buffer.from(provided)
  const b = Buffer.from(expected)
  return a.length === b.length && crypto.timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const authHeader = req.headers.get('authorization')
    const internalSecret = req.headers.get('x-internal-secret')
    const expectedSecret = process.env.NEXTAUTH_SECRET

    const bearerSecret = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null
    const isInternalAuth =
      verifyInternalSecret(internalSecret, expectedSecret) ||
      verifyInternalSecret(bearerSecret, expectedSecret)

    const isAdmin = session && ((session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email))

    if (!isAdmin && !isInternalAuth) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required' }, { status: 401 })
    }

    const payload = await req.json().catch(() => null)
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    const { to, subject, html, text, type, orderId, data } = payload

    let result

    switch (type) {
      case 'order_confirmation': {
        const order = data?.order || (orderId ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } }) : null)
        if (!order) return NextResponse.json({ error: 'Order details required for order_confirmation email' }, { status: 400 })
        result = await sendOrderConfirmationEmail({ order, customerEmail: to })
        break
      }

      case 'order_shipped': {
        const order = data?.order || (orderId ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } }) : null)
        if (!order) return NextResponse.json({ error: 'Order details required' }, { status: 400 })
        result = await sendOrderShippedEmail({
          order,
          customerEmail: to,
          courierName: data?.courierName,
          trackingNumber: data?.trackingNumber,
        })
        break
      }

      case 'order_delivered': {
        const order = data?.order || (orderId ? await prisma.order.findUnique({ where: { id: orderId } }) : null)
        if (!order) return NextResponse.json({ error: 'Order details required' }, { status: 400 })
        result = await sendOrderDeliveredEmail({ order, customerEmail: to })
        break
      }

      case 'owner_alert': {
        const order = data?.order || (orderId ? await prisma.order.findUnique({ where: { id: orderId }, include: { items: true } }) : null)
        if (!order) return NextResponse.json({ error: 'Order details required' }, { status: 400 })
        result = await sendOwnerOrderAlertEmail({ order })
        break
      }

      case 'contact_inquiry': {
        if (!data?.name || !data?.phone || !data?.message) {
          return NextResponse.json({ error: 'Missing required contact lead data' }, { status: 400 })
        }
        result = await sendContactFormEmail(data)
        break
      }

      case 'otp': {
        if (!to || !data?.otp) return NextResponse.json({ error: 'Missing to address or otp' }, { status: 400 })
        result = await sendOtpEmail({ to, otp: data.otp, customerName: data.customerName })
        break
      }

      case 'custom':
      default: {
        if (!to || !subject || !html) {
          return NextResponse.json({ error: 'Missing to, subject, or html body' }, { status: 400 })
        }
        result = await sendEmail({ to, subject, html, text })
        break
      }
    }

    return NextResponse.json({
      ...result,
      configured: isEmailConfigured(),
    })
  } catch (error: any) {
    console.error('[Email API] Route error:', error)
    return NextResponse.json({ error: error.message || 'Failed to dispatch email' }, { status: 500 })
  }
}
