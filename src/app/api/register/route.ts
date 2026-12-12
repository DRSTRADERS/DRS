import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { isOwnerEmail } from '@/lib/adminAuth'
import { sanitizePlainText } from '@/lib/sanitize'

const registerRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkRegisterRateLimit(ip: string): boolean {
  const now = Date.now()
  if (registerRateLimitMap.size > 500) {
    Array.from(registerRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 15 * 60 * 1000) registerRateLimitMap.delete(k)
    })
  }
  const rec = registerRateLimitMap.get(ip)
  if (!rec || now - rec.firstAttempt > 15 * 60 * 1000) {
    registerRateLimitMap.set(ip, { count: 1, firstAttempt: now })
    return true
  }
  if (rec.count >= 10) return false
  rec.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (!checkRegisterRateLimit(clientIp)) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please try again later.' },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const { name, email, phone, password } = body

    if (!name || !email || !password || typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
      return NextResponse.json({ error: 'Name, email/phone, and password are required' }, { status: 400 })
    }

    const cleanName = sanitizePlainText(name).slice(0, 100).trim()
    if (!cleanName) {
      return NextResponse.json({ error: 'Please enter a valid full name' }, { status: 400 })
    }

    if (password.length < 8 || password.length > 128) {
      return NextResponse.json({ error: 'Password must be between 8 and 128 characters long' }, { status: 400 })
    }

    const cleanIdentifier = email.trim()
    const cleanPhoneInput = phone ? phone.toString().replace(/[^0-9]/g, '') : ''
    const isEmail = cleanIdentifier.includes('@')

    if (isEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanIdentifier.toLowerCase())) {
      return NextResponse.json({ error: 'Please enter a valid email address' }, { status: 400 })
    }

    const identifierDigits = cleanIdentifier.replace(/[^0-9]/g, '')
    if (!isEmail && identifierDigits.length < 10) {
      return NextResponse.json({ error: 'Please enter a valid email address or 10-digit mobile number' }, { status: 400 })
    }

    const actualEmail = isEmail
      ? cleanIdentifier.toLowerCase()
      : `phone_${identifierDigits.slice(-10)}@drstraders.local`
    const rawPhone = cleanPhoneInput || (isEmail ? '' : identifierDigits)
    const actualPhone = rawPhone.length >= 10 ? rawPhone.slice(-10) : (rawPhone || null)

    // Prevent hijacking store owner email or phone
    if (isOwnerEmail(actualEmail) || actualPhone === '6374966736') {
      return NextResponse.json(
        { error: 'An account already exists with this email or phone number. Please sign in instead.' },
        { status: 400 }
      )
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: actualEmail },
          ...(actualPhone
            ? [
                { phone: actualPhone },
                { phone: `+91${actualPhone}` },
                { phone: `91${actualPhone}` },
              ]
            : []),
        ],
      },
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'An account already exists with this email or phone number. Please sign in instead.' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const role = 'customer' // Strict RBAC: public registration is strictly customer only

    const user = await prisma.user.create({
      data: {
        name: cleanName,
        email: actualEmail,
        phone: actualPhone,
        password: hashedPassword,
        role,
      },
    })

    return NextResponse.json({ success: true, user: { id: user.id, email: user.email, name: user.name } })
  } catch (error: any) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Failed to create account' }, { status: 500 })
  }
}
