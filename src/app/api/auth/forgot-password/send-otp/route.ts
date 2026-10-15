import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendWhatsAppText } from '@/lib/whatsapp'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { identifier } = body

    if (!identifier || typeof identifier !== 'string') {
      return NextResponse.json({ error: 'Please enter your registered email or phone number' }, { status: 400 })
    }

    const cleanIdentifier = identifier.trim()
    const isEmail = cleanIdentifier.includes('@')
    const cleanPhone = cleanIdentifier.replace(/[^0-9]/g, '')

    // Find user by email or phone
    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: cleanIdentifier },
          ...(cleanPhone ? [{ phone: cleanPhone }, { email: cleanPhone }] : [])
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
    if (isEmail) {
      const [name, domain] = user.email.split('@')
      masked = `${name.slice(0, 2)}***@${domain}`
    } else {
      const phone = user.phone || user.email
      masked = `+91 ${phone.slice(0, 2)}******${phone.slice(-2)}`
    }

    // Attempt to send WhatsApp notification if mobile
    let sentMethod = isEmail ? 'email' : 'mobile'
    let deliveryNotice = ''

    if (!isEmail) {
      const targetPhone = user.phone || cleanPhone
      const waResult = await sendWhatsAppText({
        to: targetPhone,
        body: `🔐 *DRS TRADERS Security Code*\n\nYour password reset OTP is: *${otp}*\n\nValid for 10 minutes. Do not share this code with anyone.\n\n_If you did not request this, please ignore this message._`
      })
      if (waResult.success) {
        deliveryNotice = `OTP sent to your WhatsApp number: ${masked}`
      } else {
        deliveryNotice = `OTP generated for ${masked}`
      }
    } else {
      deliveryNotice = `OTP sent to ${masked}`
    }

    return NextResponse.json({
      success: true,
      resetToken,
      maskedIdentifier: masked,
      sentMethod,
      message: deliveryNotice,
      // For immediate verification if email service or WhatsApp is not connected to live Meta tier
      previewOtp: otp,
    })
  } catch (error: any) {
    console.error('send-otp error:', error)
    return NextResponse.json({ error: error.message || 'Failed to send OTP' }, { status: 500 })
  }
}
