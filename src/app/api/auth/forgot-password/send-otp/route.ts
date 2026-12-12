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

const otpRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  if (otpRateLimitMap.size > 500) {
    Array.from(otpRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 10 * 60 * 1000) otpRateLimitMap.delete(k)
    })
  }
  const record = otpRateLimitMap.get(key)
  if (!record || now - record.firstAttempt > 10 * 60 * 1000) {
    otpRateLimitMap.set(key, { count: 1, firstAttempt: now })
    return true
  }
  if (record.count >= 5) {
    return false
  }
  record.count++
  return true
}

function isOwnerInput(raw: string, cleanPhone: string): boolean {
  const lower = raw.trim().toLowerCase()
  return (
    OWNER_EMAILS.includes(lower) ||
    (cleanPhone.length >= 10 && cleanPhone.slice(-10) === '6374966736')
  )
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { identifier } = body

    if (!identifier || typeof identifier !== 'string' || !identifier.trim()) {
      return NextResponse.json({ error: 'Please enter your registered email or phone number' }, { status: 400 })
    }

    const rawIdentifier = identifier.trim()
    const cleanIdentifier = rawIdentifier.toLowerCase()
    const cleanPhone = cleanIdentifier.replace(/[^0-9]/g, '')
    const phone10 = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone
    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'

    if (!checkRateLimit(`ip:${clientIp}`) || !checkRateLimit(`id:${cleanIdentifier}`)) {
      return NextResponse.json(
        { error: 'Too many OTP requests. Please wait 10 minutes before trying again.' },
        { status: 429 }
      )
    }

    const isEmail = cleanIdentifier.includes('@')
    const isOwner = isOwnerInput(rawIdentifier, cleanPhone)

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
        { email: cleanPhone },
        { email: `phone_${cleanPhone}@drstraders.local` },
        { email: `phone_${phone10}@drstraders.local` }
      )
    }

    let user = await prisma.user.findFirst({
      where: { OR: searchCriteria },
    })
    if (!user && isOwner) {
      user =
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

    if (!user) {
      return NextResponse.json(
        { error: 'No account found with this email or mobile number.' },
        { status: 404 }
      )
    }

    // Generate cryptographically secure 6-digit OTP
    const otp = crypto.randomInt(100000, 1000000).toString()
    const otpHash = await bcrypt.hash(otp, 8)
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes
    // Password fingerprint ensures one-time use (token becomes invalid immediately after password changes)
    const pwdFp = crypto.createHash('sha256').update(user.password).digest('hex').slice(0, 16)

    const payloadJson = JSON.stringify({
      uid: user.id,
      oh: otpHash,
      exp: expiresAt,
      fp: pwdFp,
    })
    const payloadB64 = Buffer.from(payloadJson, 'utf8').toString('base64url')
    const signature = crypto.createHmac('sha256', authSecret).update(payloadB64).digest('hex')
    const resetToken = `${payloadB64}.${signature}`

    // Mask identifier for user display
    let masked = ''
    const userHasRealEmail = Boolean(user.email && !user.email.endsWith('@drstraders.local'))
    const userPhone = user.phone || (phone10.length === 10 ? phone10 : null)

    if (isEmail || userHasRealEmail) {
      const emailToMask = userHasRealEmail ? user.email : cleanIdentifier
      const [name, domain] = emailToMask.split('@')
      masked = `${name.slice(0, 2)}***@${domain || 'mail.com'}`
    } else {
      const p = userPhone || phone10 || '******'
      masked = `+91 ${p.slice(0, 2)}******${p.slice(-2)}`
    }

    // Real Delivery Execution: Email, SMS, and WhatsApp (never treat simulation as live delivery!)
    let emailDelivered = false
    let smsDelivered = false
    let waDelivered = false
    let deliveryNotice = ''

    if (userHasRealEmail) {
      const emailRes = await sendOtpEmail({
        to: user.email,
        otp,
        customerName: user.name || undefined,
      })
      if (emailRes.success && !emailRes.simulated) {
        emailDelivered = true
        deliveryNotice = `Verification OTP sent to your email: ${masked}`
      } else if (emailRes.error) {
        console.warn('[OTP Delivery] Email notice:', emailRes.error)
      }
    }

    if (userPhone) {
      const smsRes = await sendOtpSms({
        phone: userPhone,
        otp,
      })
      if (smsRes.success && !smsRes.simulated) {
        smsDelivered = true
        deliveryNotice = deliveryNotice
          ? `${deliveryNotice} and via SMS`
          : `Verification OTP sent via SMS to ${masked}`
      }

      const waRes = await sendWhatsAppText({
        to: userPhone,
        body: `🔐 *DRS TRADERS Security Verification*\n\nYour password reset OTP code is: *${otp}*\n\n⏳ Valid for 10 minutes. Please do not share this code with anyone.\n\n_DRS TRADERS | Salem, Tamil Nadu_`,
      })
      if (waRes.success && !waRes.simulated) {
        waDelivered = true
        if (!deliveryNotice) {
          deliveryNotice = `Verification OTP sent to your WhatsApp at ${masked}`
        }
      }
    }

    const isLiveDelivered = emailDelivered || smsDelivered || waDelivered

    if (!isLiveDelivered) {
      deliveryNotice = `Automated Email/SMS gateways are not configured yet. Please verify via official WhatsApp Support (+91 6374966736) or configure Gmail/Fast2SMS keys in Admin > Settings.`
    }

    return NextResponse.json({
      success: true,
      resetToken,
      maskedIdentifier: masked,
      sentMethod: isEmail ? 'email' : 'mobile',
      message: deliveryNotice,
      isLiveDelivered,
      emailDelivered,
      smsDelivered,
      waDelivered,
      whatsappSupportUrl: `https://wa.me/916374966736?text=${encodeURIComponent(
        `Hi DRS TRADERS, I need help resetting my password for account: ${masked}`
      )}`,
    })
  } catch (error: any) {
    console.error('send-otp error:', error)
    return NextResponse.json({ error: error.message || 'Failed to send OTP' }, { status: 500 })
  }
}
