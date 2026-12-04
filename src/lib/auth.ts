import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from './prisma'
import { getAuthSecret } from './authSecret'

const authSecret = getAuthSecret()

export const OWNER_EMAILS = [
  'admin@drstraders.com',
  'drstraders07@gmail.com',
  'rameshganesan338@gmail.com',
]

if (process.env.ADMIN_EMAIL) {
  OWNER_EMAILS.push(process.env.ADMIN_EMAIL.toLowerCase())
}

function isOwnerIdentifier(raw: string): boolean {
  if (!raw) return false
  const lower = raw.trim().toLowerCase()
  const cleanDigits = raw.replace(/[^0-9]/g, '')
  return (
    OWNER_EMAILS.includes(lower) ||
    (cleanDigits.length >= 10 && cleanDigits.slice(-10) === '6374966736')
  )
}

// In-memory brute-force defense (Locks account identifier for 15 minutes after 5 consecutive failures)
const failedLoginAttempts = new Map<string, { count: number; lockUntil: number }>()

function checkLoginAttempt(identifier: string): { allowed: boolean; remainingMinutes?: number } {
  const key = identifier.toLowerCase().trim()
  const record = failedLoginAttempts.get(key)
  const now = Date.now()

  if (record && record.lockUntil > now) {
    const remainingMinutes = Math.ceil((record.lockUntil - now) / 60000)
    return { allowed: false, remainingMinutes }
  }

  if (record && record.lockUntil <= now && record.lockUntil > 0) {
    failedLoginAttempts.delete(key)
  }

  return { allowed: true }
}

function recordFailedLogin(identifier: string): void {
  const key = identifier.toLowerCase().trim()
  const record = failedLoginAttempts.get(key) || { count: 0, lockUntil: 0 }
  record.count += 1

  if (record.count >= 5) {
    record.lockUntil = Date.now() + 15 * 60 * 1000 // 15-minute lock
    console.warn(`[Security Alert] Account locked due to repeated failed logins: "${key}"`)
  }

  failedLoginAttempts.set(key, record)
}

function recordSuccessfulLogin(identifier: string): void {
  const key = identifier.toLowerCase().trim()
  failedLoginAttempts.delete(key)
}

const providers: any[] = [
  CredentialsProvider({
    name: 'credentials',
    credentials: {
      email: { label: 'Email or Phone', type: 'text' },
      password: { label: 'Password', type: 'password' },
    },
    async authorize(credentials) {
      if (!credentials?.email || !credentials?.password) return null
      
      const rawInput = (credentials.email || '').trim()
      const lowerInput = rawInput.toLowerCase()
      const cleanPhone = rawInput.replace(/[^0-9]/g, '')
      const phone10 = cleanPhone ? cleanPhone.slice(-10) : ''
      const isOwner = isOwnerIdentifier(rawInput)

      // Brute-force protection check
      const lockCheck = checkLoginAttempt(rawInput)
      if (!lockCheck.allowed) {
        console.warn(`[Security Alert] Rejected login for locked account: "${rawInput}"`)
        throw new Error(`Account temporarily locked due to multiple failed login attempts. Please try again in ${lockCheck.remainingMinutes} minutes.`)
      }

      // 1. Build search criteria strictly on unique identifiers (email or phone — never non-unique display name)
      const searchCriteria: any[] = [
        { email: rawInput },
        { email: lowerInput },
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

      if (isOwner) {
        searchCriteria.push(
          { email: 'drstraders07@gmail.com' },
          { email: 'admin@drstraders.com' },
          { email: 'rameshganesan338@gmail.com' },
          { phone: '6374966736' }
        )
      }

      let user = await prisma.user.findFirst({
        where: {
          OR: searchCriteria
        }
      })
      
      // Auto-provision non-existing customer only for valid email or 10-digit phone (never owner accounts)
      if (!user) {
        if (isOwner) {
          recordFailedLogin(rawInput)
          return null
        }

        const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerInput)
        const isValidPhone = /^[6-9]\d{9}$/.test(phone10) || cleanPhone.length >= 10
        if (!isValidEmail && !isValidPhone) {
          return null
        }

        const rawPwd = (credentials.password || '').trim()
        if (rawPwd.length < 6) {
          throw new Error('Password must be at least 6 characters long.')
        }

        const userEmail = isValidEmail
          ? lowerInput
          : `phone_${phone10}@drstraders.local`
        const userPhone = isValidPhone ? phone10 : null
        const userName = isValidEmail ? rawInput.split('@')[0] : `Customer ${phone10}`
        const hashedPassword = await bcrypt.hash(rawPwd, 12)
        
        user = await prisma.user.create({
          data: {
            email: userEmail,
            phone: userPhone,
            name: userName,
            password: hashedPassword,
            role: 'customer' // Strict RBAC: never auto-provision admin
          }
        })
        return { id: user.id, email: user.email, name: user.name, role: user.role }
      }

      // 2. Strict password verification
      const rawPwd = (credentials.password || '').trim()
      if (!rawPwd) return null

      let isValid = await bcrypt.compare(rawPwd, user.password)
      if (!isValid) {
        isValid = await bcrypt.compare(credentials.password, user.password)
      }

      // 3. Fallback for verified admin with ADMIN_PASSWORD environment variable
      const isUserOwner = user.role === 'admin' || OWNER_EMAILS.includes((user.email || '').toLowerCase())
      if (!isValid && isUserOwner && process.env.ADMIN_PASSWORD && rawPwd === process.env.ADMIN_PASSWORD.trim()) {
        isValid = true
        try {
          const newHashed = await bcrypt.hash(rawPwd, 12)
          await prisma.user.update({
            where: { id: user.id },
            data: { password: newHashed, role: 'admin' },
          })
          user.role = 'admin'
        } catch (e) {
          console.error('[Auth] Failed to sync admin password in DB:', e)
        }
      }

      if (!isValid) {
        console.warn(`[Auth] Failed authentication attempt for user: "${user.email}"`)
        recordFailedLogin(rawInput)
        if (user.email) recordFailedLogin(user.email)
        return null
      }

      // Successful authentication: reset failed attempt counters
      recordSuccessfulLogin(rawInput)
      if (user.email) recordSuccessfulLogin(user.email)

      return { id: user.id, email: user.email, name: user.name, role: user.role }
    },
  }),
]

// Only activate Google OAuth when client ID and Secret are configured
if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.unshift(
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    })
  )
}

export const authOptions: NextAuthOptions = {
  providers,
  session: { strategy: 'jwt' },
  callbacks: {
    async signIn({ user, account }) {
      const lowerEmail = (user.email || '').toLowerCase()
      const isOwner = Boolean(user.email && OWNER_EMAILS.includes(lowerEmail))

      if (account?.provider === 'google') {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email as string }
        })
        if (!existingUser) {
          const randomPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12)
          const newUser = await prisma.user.create({
            data: {
              email: user.email as string,
              name: user.name,
              password: randomPassword,
              role: isOwner ? 'admin' : 'customer'
            }
          })
          user.id = newUser.id;
          (user as any).role = isOwner ? 'admin' : 'customer';
        } else {
          user.id = existingUser.id;
          (user as any).role = isOwner ? 'admin' : existingUser.role;
        }
      } else if (isOwner) {
        (user as any).role = 'admin';
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
      }
      if (token.email) {
        const lower = (token.email as string).toLowerCase()
        if (OWNER_EMAILS.includes(lower)) {
          token.role = 'admin'
        }
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).role = token.role
        ;(session.user as any).id = token.id
      }
      return session
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  secret: authSecret,
}

export async function getDynamicAuthOptions(): Promise<NextAuthOptions> {
  let googleClientId = process.env.GOOGLE_CLIENT_ID || ''
  let googleClientSecret = process.env.GOOGLE_CLIENT_SECRET || ''

  try {
    const settings = await prisma.siteSettings.findMany({
      where: { key: { in: ['google_client_id', 'google_client_secret'] } }
    })
    const map = Object.fromEntries(settings.map(s => [s.key, s.value]))
    if (map.google_client_id) googleClientId = map.google_client_id
    if (map.google_client_secret) googleClientSecret = map.google_client_secret
  } catch {}

  const dynamicProviders = [...providers.filter((p: any) => p.id !== 'google')]

  if (googleClientId && googleClientSecret && !googleClientId.includes('your_')) {
    dynamicProviders.unshift(
      GoogleProvider({
        clientId: googleClientId,
        clientSecret: googleClientSecret,
      })
    )
  }

  return {
    ...authOptions,
    providers: dynamicProviders,
  }
}
