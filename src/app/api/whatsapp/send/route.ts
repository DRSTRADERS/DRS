import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { 
  sendWhatsAppText, 
  buildOrderConfirmationMessage, 
  buildShippedMessage, 
  buildOutForDeliveryMessage, 
  buildDeliveredMessage, 
  buildOwnerAlertMessage,
  buildOtpMessage,
  isWhatsAppConfigured 
} from '@/lib/whatsapp'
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
    // 1. Authorization: Admin session OR internal API Secret header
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
      return NextResponse.json({ error: 'Unauthorized: Admin authentication or internal secret required' }, { status: 401 })
    }

    const payload = await req.json().catch(() => null)
    if (!payload || typeof payload !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    const { to, body: messageBody, template, orderId, data } = payload

    if (!to) {
      return NextResponse.json({ error: 'Missing destination phone number ("to")' }, { status: 400 })
    }

    let finalBody = messageBody

    // If a template is specified, build the appropriate body
    if (template && data) {
      switch (template) {
        case 'order_confirmation':
          finalBody = buildOrderConfirmationMessage(data)
          break
        case 'order_shipped':
          finalBody = buildShippedMessage(data)
          break
        case 'out_for_delivery':
          finalBody = buildOutForDeliveryMessage(data)
          break
        case 'delivered':
          finalBody = buildDeliveredMessage(data)
          break
        case 'owner_alert':
          finalBody = buildOwnerAlertMessage(data)
          break
        case 'otp':
          finalBody = buildOtpMessage(data.otp)
          break
      }
    }

    if (!finalBody) {
      return NextResponse.json({ error: 'Either "body" or valid "template" with "data" is required' }, { status: 400 })
    }

    const result = await sendWhatsAppText({ to, body: finalBody })

    // Log the transaction
    if (orderId || result.success) {
      try {
        await prisma.whatsAppLog.create({
          data: {
            orderId: orderId || null,
            type: template?.startsWith('owner') ? 'owner' : 'customer',
            template: template || 'custom',
            phone: to,
            status: result.success ? 'sent' : 'failed',
            error: result.error,
          },
        })
      } catch (logErr) {
        console.warn('[WhatsApp API] Logging error:', logErr)
      }
    }

    return NextResponse.json({
      success: result.success,
      messageId: result.messageId,
      simulated: result.simulated,
      error: result.error,
      configured: isWhatsAppConfigured(),
    })
  } catch (err: any) {
    console.error('[WhatsApp API] Route error:', err)
    return NextResponse.json({ error: err.message || 'Internal server error' }, { status: 500 })
  }
}
