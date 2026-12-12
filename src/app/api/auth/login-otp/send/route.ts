import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendOtpEmail } from '@/lib/email'
import { sendOtpSms } from '@/lib/sms'
import { sendWhatsAppText } from '@/lib/whatsapp'
import { OWNER_EMAILS } from '@/lib/auth'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getAuthSecret } from '@/lib/authSecret'

const authSecret = getAuthSecret()

const loginOtpRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  if (loginOtpRateLimitMap.size > 500) {
    Array.from(loginOtpRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 10 * 60 * 1000) loginOtpRateLimitMap.delete(k)
    })
  }
  const rec = loginOtpRateLimitMap.get(key)
  if (!rec || now - rec.firstAttempt > 10 * 60 * 1000) {
    loginOtpRateLimitMap.set(key, { count: 1, firstAttempt: now })
    return true
  }
  if (rec.count >= 5) return false
  rec.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { identifier, channel = 'auto' } = body

    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
      return NextResponse.json({ error: 'Please enter your email address or 10-digit mobile number' }, { status: 400 })
    }

    const rawIdentifier = identifier.trim()
    const cleanIdentifier = rawIdentifier.toLowerCase()
    const cleanPhone = cleanIdentifier.replace(/[^0-9]/g, '')
    const phone10 = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier)
    const isPhone = /^[6-9]\d{9}$/.test(phone10) || cleanPhone.length >= 10

    if (!isEmail && !isPhone) {
      return NextResponse.json(
        { error: 'Please enter a valid email address or 10-digit Indian mobile number' },
        { status: 400 }
      )
    }

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (!checkRateLimit(`ip:${clientIp}`) || !checkRateLimit(`id:${cleanIdentifier}`)) {
      return NextResponse.json(
        { error: 'Too many OTP requests. Please wait 10 minutes before trying again.' },
        { status: 429 }
      )
    }

    const isOwner =
      OWNER_EMAILS.includes(cleanIdentifier) ||
      (phone10 === '6374966736')

    const searchCriteria: any[] = [
      { email: rawIdentifier },
      { email: cleanIdentifier },
    ]
    if (cleanPhone) {
      searchCriteria.push(
        { phone: cleanPhone },
        { phone: phone10 },
        { phone: `+91${phone10}` },
        { phone: `91${phone10}` },
        { email: `phone_${phone10}@drstraders.local` }
      )
    }

    let existingUser = await prisma.user.findFirst({ where: { OR: searchCriteria } })
    if (!existingUser && isOwner) {
      existingUser =
        (await prisma.user.findFirst({
          where: {
            OR: [
              { email: 'drstraders07@gmail.com' },
              { email: 'rameshganesan338@gmail.com' },
              { phone: '6374966736' },
            ],
          },
        })) ||
        (await prisma.user.findFirst({
          where: { email: 'admin@drstraders.com' },
        }))
    }

    const otp = crypto.randomInt(100000, 1000000).toString()
    const otpHash = await bcrypt.hash(otp, 8)
    const expiresAt = Date.now() + 10 * 60 * 1000
    const jti = crypto.randomBytes(12).toString('hex')

    const payloadJson = JSON.stringify({
      id: rawIdentifier,
      uid: existingUser?.id || null,
      oh: otpHash,
      exp: expiresAt,
      jti,
    })
    const payloadB64 = Buffer.from(payloadJson, 'utf8').toString('base64url')
    const signature = crypto.createHmac('sha256', authSecret).update(payloadB64).digest('hex')
    const otpToken = `${payloadB64}.${signature}`

    const targetEmail = isEmail
      ? cleanIdentifier
      : existingUser?.email && !existingUser.email.endsWith('@drstraders.local')
      ? existingUser.email
      : null
    const targetPhone = isPhone ? phone10 : existingUser?.phone || null

    const maskedEmail = targetEmail
      ? (() => {
          const [name, domain] = targetEmail.split('@')
          return `${name.slice(0, 2)}***@${domain || 'mail.com'}`
        })()
      : ''
    const maskedPhone = targetPhone
      ? `+91 ${targetPhone.slice(0, 2)}******${targetPhone.slice(-2)}`
      : ''
    let masked = isEmail ? maskedEmail || maskedPhone : maskedPhone || maskedEmail

    let emailDelivered = false
    let smsDelivered = false
    let waDelivered = false
    let deliveryNotice = ''

    if (targetEmail && (channel === 'auto' || channel === 'email')) {
      const emailRes = await sendOtpEmail({
        to: targetEmail,
        otp,
        customerName: existingUser?.name || undefined,
      })
      if (emailRes.success && !emailRes.simulated) {
        emailDelivered = true
        masked = maskedEmail || masked
        deliveryNotice = `Login OTP sent to your email: ${maskedEmail}`
      }
    }

    if (targetPhone && (channel === 'auto' || channel === 'sms' || channel === 'whatsapp')) {
      if (channel === 'auto' || channel === 'sms') {
        const smsRes = await sendOtpSms({ phone: targetPhone, otp })
        if (smsRes.success && !smsRes.simulated) {
          smsDelivered = true
          masked = maskedPhone || masked
          deliveryNotice = deliveryNotice
            ? `${deliveryNotice} and SMS (${maskedPhone})`
            : `Login OTP sent via SMS to ${maskedPhone}`
        }
      }
      if (channel === 'auto' || channel === 'whatsapp') {
        const waRes = await sendWhatsAppText({
          to: targetPhone,
          body: `🔐 *DRS TRADERS Login OTP*\n\nYour 6-digit login code is: *${otp}*\n\n⏳ Valid for 10 minutes. Do not share this code.\n\n_DRS TRADERS | Salem, Tamil Nadu_`,
        })
        if (waRes.success && !waRes.simulated) {
          waDelivered = true
          masked = maskedPhone || masked
          if (!deliveryNotice) {
            deliveryNotice = `Login OTP sent to WhatsApp at ${maskedPhone}`
          }
        }
      }
    }

    const isLiveDelivered = emailDelivered || smsDelivered || waDelivered

    if (!isLiveDelivered) {
      deliveryNotice = isPhone
        ? 'SMS / WhatsApp keys are not configured yet in Admin Settings. Try logging in with your Email address (Email OTP is active!) or use Password login.'
        : 'Selected OTP channel is not configured yet in Admin → Store Settings. Use Email OTP or Password login instead.'
    }

    return NextResponse.json({
      success: true,
      otpToken,
      maskedIdentifier: masked,
      isLiveDelivered,
      emailDelivered,
      smsDelivered,
      waDelivered,
      message: deliveryNotice,
      whatsappSupportUrl: `https://wa.me/916374966736?text=${encodeURIComponent(
        `Hi DRS TRADERS, I need login assistance for ${masked}`
      )}`,
    })
  } catch (error: any) {
    console.error('login-otp send error:', error)
    return NextResponse.json({ error: error?.message || 'Failed to send login OTP' }, { status: 500 })
  }
}
