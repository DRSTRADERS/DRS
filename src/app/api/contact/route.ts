import { NextRequest, NextResponse } from 'next/server'
import { notifyContactInquiry } from '@/lib/notifications'
import { sanitizePlainText } from '@/lib/sanitize'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { name, phone, email, message } = body

    if (!name || !phone || !message) {
      return NextResponse.json(
        { success: false, error: 'Please provide your name, phone number, and message' },
        { status: 400 }
      )
    }

    const cleanName = sanitizePlainText(name).trim()
    const cleanPhone = phone.replace(/[^0-9+ ]/g, '').trim()
    const cleanEmail = email ? sanitizePlainText(email).trim() : undefined
    const cleanMessage = sanitizePlainText(message).trim()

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
