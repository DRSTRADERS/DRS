import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const settings = await prisma.siteSettings.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  const envStatus = {
    emailConfigured: Boolean(
      (process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD) ||
        (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS)
    ),
    smsConfigured: Boolean(
      (process.env.FAST2SMS_API_KEY && !process.env.FAST2SMS_API_KEY.includes('your_')) ||
        (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_PHONE_NUMBER)
    ),
    whatsappConfigured: Boolean(
      process.env.WHATSAPP_PHONE_NUMBER_ID &&
        process.env.WHATSAPP_ACCESS_TOKEN &&
        !process.env.WHATSAPP_ACCESS_TOKEN.includes('your_')
    ),
    googleConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
  }
  return NextResponse.json(
    { settings: map, envStatus },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  )
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 })
  }

  const updates = Object.entries(body)

  for (const [key, rawValue] of updates) {
    if (!key || typeof key !== 'string' || key.length > 100) continue
    const value = rawValue === null || rawValue === undefined ? '' : String(rawValue)

    if ((key === 'ga_measurement_id' || key === 'google_analytics_id') && value.trim()) {
      if (!/^[A-Za-z0-9_-]+$/.test(value.trim())) {
        return NextResponse.json(
          { error: 'Invalid Google Analytics Measurement ID format (expected e.g. G-XXXXXXXXXX)' },
          { status: 400 }
        )
      }
    }

    await prisma.siteSettings.upsert({
      where: { key },
      update: { value: value.trim() },
      create: { key, value: value.trim() },
    })
  }

  try {
    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/sarees')
    revalidatePath('/cart')
    revalidatePath('/checkout')
    revalidatePath('/contact')
  } catch (e) {
    console.warn('Settings revalidation warning:', e)
  }

  return NextResponse.json({ success: true })
}
