import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { verifyOwnerAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const ALLOWED_SETTINGS_KEYS = new Set([
  'phone',
  'email',
  'instagram',
  'youtube',
  'gst_number',
  'shipping_standard_days',
  'shipping_express_days',
  'shipping_standard_fee',
  'shipping_express_fee',
  'shipping_free_above',
  'cod_enabled',
  'razorpay_mode',
  'razorpay_key_id',
  'razorpay_key_secret',
  'whatsapp_notifications_enabled',
  'whatsapp_owner_number',
  'whatsapp_phone_number_id',
  'whatsapp_access_token',
  'sms_notifications_enabled',
  'fast2sms_api_key',
  'twilio_account_sid',
  'twilio_auth_token',
  'twilio_phone_number',
  'email_notifications_enabled',
  'owner_email',
  'gmail_user',
  'gmail_app_password',
  'smtp_host',
  'smtp_port',
  'smtp_user',
  'smtp_pass',
  'smtp_from',
  'google_client_id',
  'google_client_secret',
  'google_site_verification',
  'ga_measurement_id',
  'google_analytics_id',
  'facebook_pixel_id',
  'notifications_simulation_mode',
])

const SECRET_SETTINGS_KEYS = new Set([
  'whatsapp_access_token',
  'fast2sms_api_key',
  'twilio_auth_token',
  'gmail_app_password',
  'smtp_pass',
  'google_client_secret',
  'razorpay_key_secret',
])

const MASK_PLACEHOLDER = '••••••••'

export async function GET(req: NextRequest) {
  try {
    if (!(await verifyOwnerAdmin(req))) {
      return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
    }

    const settings = await prisma.siteSettings.findMany()
    const map = Object.fromEntries(
      settings.map((s) => [
        s.key,
        SECRET_SETTINGS_KEYS.has(s.key) && s.value ? MASK_PLACEHOLDER : s.value,
      ])
    )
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
  } catch (err) {
    console.error('[Settings GET Error]:', err)
    return NextResponse.json({ error: 'Failed to load settings' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function POST(req: NextRequest) {
  try {
    if (!(await verifyOwnerAdmin(req))) {
      return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object' || Array.isArray(body)) {
      return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 })
    }

    const updates = Object.entries(body)

    for (const [key, rawValue] of updates) {
      if (!key || typeof key !== 'string' || !ALLOWED_SETTINGS_KEYS.has(key)) continue
      const value = rawValue === null || rawValue === undefined ? '' : String(rawValue)
      if (SECRET_SETTINGS_KEYS.has(key) && value.trim() === MASK_PLACEHOLDER) {
        continue
      }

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
  } catch (err) {
    console.error('[Settings POST Error]:', err)
    return NextResponse.json({ error: 'Failed to save settings' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
