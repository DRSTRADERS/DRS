import { NextRequest, NextResponse } from 'next/server'
import { notifyContactInquiry } from '@/lib/notifications'
import { sanitizePlainText } from '@/lib/sanitize'

export const dynamic = 'force-dynamic'

const contactRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkContactRateLimit(ip: string): boolean {
  const now = Date.now()
  if (contactRateLimitMap.size > 500) {
    Array.from(contactRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 15 * 60 * 1000) contactRateLimitMap.delete(k)
    })
  }
  const record = contactRateLimitMap.get(ip)
  if (!record) {
    contactRateLimitMap.set(ip, { count: 1, firstAttempt: now })
    return true
  }
  if (now - record.firstAttempt > 15 * 60 * 1000) {
    contactRateLimitMap.set(ip, { count: 1, firstAttempt: now })
    return true
  }
  if (record.count >= 5) {
    return false
  }
  record.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (!checkContactRateLimit(clientIp)) {
      return NextResponse.json(
        { success: false, error: 'Too many messages sent. Please wait a few minutes before trying again.' },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 })
    }
    const { name, phone, email, message, website, _hp } = body

    // Honeypot field check: bots automatically fill hidden fields
    if (website || _hp) {
      return NextResponse.json({
        success: true,
        message: 'Thank you! Your message has been received.',
      })
    }

    if (!name || !phone || !message || typeof name !== 'string' || typeof phone !== 'string' || typeof message !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Please provide your name, phone number, and message' },
        { status: 400 }
      )
    }

    const cleanName = sanitizePlainText(name).slice(0, 100).trim()
    const cleanPhone = phone.replace(/[^0-9+ ]/g, '').slice(0, 20).trim()
    const cleanEmail = email ? sanitizePlainText(email).slice(0, 150).trim() : undefined
    const cleanMessage = sanitizePlainText(message).slice(0, 1000).trim()

    // Dispatch background notifications asynchronously (Email & WhatsApp to owner)
    await notifyContactInquiry({
      name: cleanName,
      phone: cleanPhone,
      email: cleanEmail,
      message: cleanMessage,
    })

    return NextResponse.json({
      success: true,
      message: 'Thank you! Your message has been received. Our team will contact you shortly.',
    })
  } catch (err: any) {
    console.error('[Contact API] Failed to handle contact message:', err)
    return NextResponse.json(
      { success: false, error: 'Failed to process inquiry. Please message us on WhatsApp.' },
      { status: 500 }
    )
  }
}
