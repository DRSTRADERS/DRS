import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendOtpEmail, isEmailConfigured } from '@/lib/email'
import { sendOtpSms } from '@/lib/sms'
import { sendWhatsAppText } from '@/lib/whatsapp'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getAuthSecret } from '@/lib/authSecret'

const authSecret = getAuthSecret()

const otpRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkRateLimit(key: string): boolean {
  const now = Date.now()
  const record = otpRateLimitMap.get(key)
  if (!record) {
    otpRateLimitMap.set(key, { count: 1, firstAttempt: now })
    return true
  }
  if (now - record.firstAttempt > 10 * 60 * 1000) {
    otpRateLimitMap.set(key, { count: 1, firstAttempt: now })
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
    const body = await req.json()
    const { identifier } = body

    if (!identifier || typeof identifier !== 'string') {
      return NextResponse.json({ error: 'Please enter your registered email or phone number' }, { status: 400 })
    }

    const cleanIdentifier = identifier.trim().toLowerCase()
    if (!checkRateLimit(cleanIdentifier)) {
      return NextResponse.json({ 
        error: 'Too many OTP requests. Please wait a few minutes before trying again.' 
      }, { status: 429 })
    }
    const isEmail = cleanIdentifier.includes('@')
    const cleanPhone = cleanIdentifier.replace(/[^0-9]/g, '')

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier },
          ...(cleanPhone ? [
            { phone: cleanPhone },
            { phone: cleanPhone.slice(-10) },
            { email: cleanPhone },
            { email: `phone_${cleanPhone}@drstraders.local` },
            { email: `phone_${cleanPhone.slice(-10)}@drstraders.local` },
          ] : [])
        ]
      }
    })

    if (!user) {
      return NextResponse.json({ error: 'No account found with this email or mobile number.' }, { status: 404 })
    }

    // Generate secure 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString()
    const otpHash = await bcrypt.hash(otp, 8)
    const expiresAt = Date.now() + 10 * 60 * 1000 // 10 minutes

    // Create cryptographically signed token
    const payload = `${user.id}|${user.email}|${otpHash}|${expiresAt}`
    const signature = crypto.createHmac('sha256', authSecret).update(payload).digest('hex')
    const resetToken = Buffer.from(`${payload}|${signature}`).toString('base64url')

    // Mask identifier for user display
    let masked = ''
    const userHasRealEmail = user.email && !user.email.endsWith('@drstraders.local')
    const userPhone = user.phone || (cleanPhone ? cleanPhone.slice(-10) : null)

    if (isEmail || userHasRealEmail) {
      const emailToMask = userHasRealEmail ? user.email : cleanIdentifier
      const [name, domain] = emailToMask.split('@')
      masked = `${name.slice(0, 2)}***@${domain || 'mail.com'}`
    } else {
      const p = userPhone || cleanPhone
      masked = `+91 ${p.slice(0, 2)}******${p.slice(-2)}`
    }

    // =========================================================================
    // Real Delivery Execution: Email, SMS, and WhatsApp
    // =========================================================================
    let emailDelivered = false
    let smsDelivered = false
    let waDelivered = false
    let deliveryNotice = ''

    // 1. Send Email if user has a real email address
    if (userHasRealEmail) {
      const emailRes = await sendOtpEmail({
        to: user.email,
        otp,
        customerName: user.name || undefined,
      })
      if (emailRes.success) {
        emailDelivered = true
        deliveryNotice = `Verification OTP sent to your email: ${masked}`
      } else {
        console.warn('[Delivery] Email sending notice:', emailRes.error)
      }
    }

    // 2. Send SMS / WhatsApp if user has a phone number
    if (userPhone) {
      // Try SMS
      const smsRes = await sendOtpSms({
        phone: userPhone,
        otp,
      })
      if (smsRes.success) {
        smsDelivered = true
        deliveryNotice = `Verification OTP sent via SMS to ${masked}`
      }

      // Try WhatsApp Cloud API
      const waRes = await sendWhatsAppText({
        to: userPhone,
        body: `🔐 *DRS TRADERS Security Verification*\n\nYour password reset OTP code is: *${otp}*\n\n⏳ Valid for 10 minutes. Please do not share this code with anyone.\n\n_DRS TRADERS | Salem, Tamil Nadu_`,
      })
      if (waRes.success) {
        waDelivered = true
        if (!deliveryNotice) {
          deliveryNotice = `Verification OTP sent to your WhatsApp at ${masked}`
        }
      }
    }

    // Fallback notice if neither live gateway was active
    const isLiveDelivered = emailDelivered || smsDelivered || waDelivered

    if (!deliveryNotice) {
      deliveryNotice = `OTP generated for ${masked}.`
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
      whatsappSupportUrl: `https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20please%20send%20my%20password%20reset%20code%20for%20account%20${encodeURIComponent(user.email || cleanIdentifier)}`,
    })
  } catch (error: any) {
    console.error('send-otp error:', error)
    return NextResponse.json({ error: error.message || 'Failed to send OTP' }, { status: 500 })
  }
}
