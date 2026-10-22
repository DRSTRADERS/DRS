import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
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

      // 1. Build search criteria
      const searchCriteria: any[] = [
        { email: rawInput },
        { email: lowerInput },
        { name: rawInput },
        { name: lowerInput },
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
      
      // Auto-provision non-existing customer if valid email or mobile is entered
      if (!user) {
        // Disallow auto-provisioning owner accounts through login
        if (isOwner) {
          return null
        }

        const isEmail = rawInput.includes('@')
        const isPhone = cleanPhone.length >= 10
        if (!isEmail && !isPhone) {
          return null
        }

        const userEmail = isEmail 
          ? lowerInput 
          : (cleanPhone ? `phone_${cleanPhone.slice(-10)}@drstraders.local` : `user_${Date.now()}@drstraders.local`)
        const userPhone = isPhone ? cleanPhone.slice(-10) : (cleanPhone || null)
        const userName = isEmail ? rawInput.split('@')[0] : (cleanPhone ? `Customer ${cleanPhone.slice(-10)}` : rawInput)
        const hashedPassword = await bcrypt.hash(credentials.password.trim(), 12)
        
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
          const randomPassword = await bcrypt.hash(Math.random().toString(36).slice(-10), 10)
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
