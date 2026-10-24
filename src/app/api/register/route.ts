import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'
import { isOwnerEmail } from '@/lib/adminAuth'

export async function POST(req: Request) {
  try {
    const { name, email, phone, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Name, email/phone, and password are required' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters long' }, { status: 400 })
    }

    const cleanIdentifier = email.trim()
    const cleanPhone = phone ? phone.toString().replace(/[^0-9]/g, '') : null
    const isEmail = cleanIdentifier.includes('@')
    const actualEmail = isEmail ? cleanIdentifier.toLowerCase() : `phone_${cleanIdentifier.replace(/[^0-9]/g, '')}@drstraders.local`
    const actualPhone = cleanPhone || (isEmail ? null : cleanIdentifier.replace(/[^0-9]/g, ''))

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: actualEmail },
          ...(actualPhone ? [
            { phone: actualPhone },
            { phone: actualPhone.slice(-10) }
          ] : [])
        ]
      }
    })

    if (existingUser || isOwnerEmail(actualEmail)) {
      return NextResponse.json({ error: 'An account already exists with this email or phone number. Please sign in instead.' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 12)
    const role = 'customer' // Strict RBAC: public registration is strictly customer only

    const user = await prisma.user.create({
      data: {
        name: name.trim(),
        email: actualEmail,
        phone: actualPhone,
        password: hashedPassword,
        role
      }
    })

    return NextResponse.json({ success: true, user: { id: user.id, email: user.email, name: user.name } })
  } catch (error: any) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: error?.message || 'Failed to create account' }, { status: 500 })
  }
}
