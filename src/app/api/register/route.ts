import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import bcrypt from 'bcryptjs'

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json()

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
    }

    if (password.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 })
    }

    const isEmail = email.includes('@')
    const actualEmail = isEmail ? email : `phone_${email}@drstraders.local`
    const actualPhone = isEmail ? null : email

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email: actualEmail },
          ...(actualPhone ? [{ phone: actualPhone }] : [])
        ]
      }
    })

    if (existingUser) {
      return NextResponse.json({ error: 'Account already exists with this email or phone' }, { status: 400 })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email: actualEmail,
        phone: actualPhone,
        password: hashedPassword,
        role: 'customer'
      }
    })

    return NextResponse.json({ success: true, user: { id: user.id, email: user.email, name: user.name } })
  } catch (error) {
    console.error('Registration error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
