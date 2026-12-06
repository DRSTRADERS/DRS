import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'

export const dynamic = 'force-dynamic'

/**
 * Meta WhatsApp Cloud API Webhook
 * GET: Webhook verification challenge
 * POST: Incoming messages, status updates (sent, delivered, read)
 */

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const mode = searchParams.get('hub.mode')
  const token = searchParams.get('hub.verify_token')
  const challenge = searchParams.get('hub.challenge')

  const verifyToken = process.env.WHATSAPP_VERIFY_TOKEN
  let isMatch = false
  if (token && verifyToken) {
    const tokenBuf = Buffer.from(token)
    const verifyBuf = Buffer.from(verifyToken)
    isMatch = tokenBuf.length === verifyBuf.length && crypto.timingSafeEqual(tokenBuf, verifyBuf)
  }

  if (mode === 'subscribe' && isMatch) {
    console.log('[WhatsApp Webhook] Challenge verified successfully')
    return new NextResponse(challenge || '', { status: 200, headers: { 'Content-Type': 'text/plain' } })
  }

  console.warn('[WhatsApp Webhook] Challenge failed. Token mismatch or missing verify secret.')
  return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
}

export async function POST(req: NextRequest) {
  try {
    const appSecret = process.env.WHATSAPP_APP_SECRET
    if (!appSecret) {
      return NextResponse.json({ error: 'WhatsApp webhook secret not configured' }, { status: 503 })
    }

    const rawBody = await req.text()
    if (rawBody.length > 256 * 1024) {
      return NextResponse.json({ error: 'Payload too large' }, { status: 413 })
    }

    const signature = req.headers.get('x-hub-signature-256') || ''
    const expected = `sha256=${crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex')}`
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expected)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 403 })
    }

    let body: any
    try {
      body = JSON.parse(rawBody || '{}')
    } catch {
      return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 })
    }
    console.log('[WhatsApp Webhook] Event received:', JSON.stringify(body, null, 2))

    const entry = body?.entry?.[0]
    const changes = entry?.changes?.[0]
    const value = changes?.value

    // 1. Process Message Status Updates (delivered, read, failed)
    if (value?.statuses && Array.isArray(value.statuses)) {
      for (const statusObj of value.statuses) {
        const messageId = statusObj.id
        const status = statusObj.status // 'sent' | 'delivered' | 'read' | 'failed'
        const recipientId = statusObj.recipient_id

        console.log(`[WhatsApp Webhook] Status update: msg ${messageId} to ${recipientId} is now "${status}"`)
      }
    }

    // 2. Process Incoming Customer Messages
    if (value?.messages && Array.isArray(value.messages)) {
      for (const message of value.messages) {
        const from = message.from
        const text = message.text?.body || message.type
        console.log(`[WhatsApp Webhook] Incoming message from +${from}: "${text}"`)

        // Optionally record incoming interaction
        try {
          await prisma.whatsAppLog.create({
            data: {
              type: 'customer',
              template: 'incoming_chat',
              phone: from,
              status: 'received',
              error: null,
            },
          })
        } catch {}
      }
    }

    return NextResponse.json({ status: 'EVENT_RECEIVED' }, { status: 200 })
  } catch (error: any) {
    console.error('[WhatsApp Webhook] Error processing event:', error)
    return NextResponse.json({ status: 'EVENT_RECEIVED' }, { status: 200 })
  }
}
