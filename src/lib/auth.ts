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

const usedLoginOtpJtis = new Map<string, number>()

const providers: any[] = [
  CredentialsProvider({
    name: 'credentials',
    credentials: {
      email: { label: 'Email or Phone', type: 'text' },
      password: { label: 'Password', type: 'password' },
      otpToken: { label: 'OTP Token', type: 'text' },
      otp: { label: 'OTP Code', type: 'text' },
    },
    async authorize(credentials) {
      // Branch A: Passwordless 6-Digit OTP Sign-In
      if (credentials?.otpToken && credentials?.otp) {
        const otpToken = credentials.otpToken.trim()
        const cleanOtp = credentials.otp.trim()
        if (!/^\d{6}$/.test(cleanOtp)) {
          throw new Error('Please enter a valid 6-digit OTP code.')
        }

        const dotIdx = otpToken.indexOf('.')
        if (dotIdx === -1) throw new Error('Invalid OTP session token.')
        const payloadB64 = otpToken.slice(0, dotIdx)
        const sig = otpToken.slice(dotIdx + 1)

        const expectedSig = crypto.createHmac('sha256', authSecret).update(payloadB64).digest('hex')
        const sigBuf = Buffer.from(sig)
        const expBuf = Buffer.from(expectedSig)
        if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
          throw new Error('Invalid OTP session signature.')
        }

        let parsed: { id: string; uid?: string | null; oh: string; exp: number; jti: string }
        try {
          parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
        } catch {
          throw new Error('Malformed OTP session.')
        }

        if (!parsed.exp || Date.now() > parsed.exp) {
          throw new Error('OTP code has expired. Please request a new code.')
        }
        if (usedLoginOtpJtis.has(parsed.jti)) {
          throw new Error('This OTP code has already been used. Please request a new code.')
        }

        const lockCheckOtp = checkLoginAttempt(parsed.id)
        if (!lockCheckOtp.allowed) {
          throw new Error(`Too many failed attempts. Try again in ${lockCheckOtp.remainingMinutes} minutes.`)
        }

        const otpMatch = await bcrypt.compare(cleanOtp, parsed.oh)
        if (!otpMatch) {
          recordFailedLogin(parsed.id)
          throw new Error('Incorrect 6-digit OTP code. Please check and try again.')
        }

        // Prevent OTP replay
        const now = Date.now()
        if (usedLoginOtpJtis.size > 500) {
          Array.from(usedLoginOtpJtis.entries()).forEach(([k, exp]) => {
            if (now > exp) usedLoginOtpJtis.delete(k)
          })
        }
        usedLoginOtpJtis.set(parsed.jti, parsed.exp)
        recordSuccessfulLogin(parsed.id)

        const rawId = parsed.id.trim()
        const lowerId = rawId.toLowerCase()
        const digits = rawId.replace(/[^0-9]/g, '')
        const p10 = digits.length >= 10 ? digits.slice(-10) : digits
        const isLoginEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerId)

        let otpUser = await prisma.user.findFirst({
          where: {
            OR: [
              { email: rawId },
              { email: lowerId },
              ...(p10 ? [{ phone: p10 }, { phone: `+91${p10}` }, { email: `phone_${p10}@drstraders.local` }] : []),
            ],
          },
        })

        if (!otpUser && parsed.uid) {
          otpUser = await prisma.user.findUnique({ where: { id: parsed.uid } })
        }

        if (!otpUser && isOwnerIdentifier(rawId)) {
          otpUser =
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

        if (!otpUser) {
          if (isOwnerIdentifier(rawId)) return null
          const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerId)
          const randomPwd = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12)
          otpUser = await prisma.user.create({
            data: {
              email: isValidEmail ? lowerId : `phone_${p10}@drstraders.local`,
              phone: !isValidEmail && p10 ? p10 : null,
              name: isValidEmail ? rawId.split('@')[0] : `Customer ${p10}`,
              password: randomPwd,
              role: 'customer',
            },
          })
        }

        const resolvedOtpEmail = isLoginEmail
          ? lowerId
          : otpUser.email === 'admin@drstraders.com' && otpUser.phone
          ? otpUser.phone
          : otpUser.email

        return { id: otpUser.id, email: resolvedOtpEmail, name: otpUser.name, role: otpUser.role, phone: otpUser.phone }
      }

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

      // 1. Prioritize exact match on entered identifier before falling back to shared owner records
      const isEnteredEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerInput)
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

      let user = await prisma.user.findFirst({
        where: {
          OR: searchCriteria
        }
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
      
      // Do not auto-provision accounts on password login (prevents duplicate accounts on typos)
      if (!user) {
        recordFailedLogin(rawInput)
        return null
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

      // Successful authentication: preserve the original login email when authenticating via owner fallback
      recordSuccessfulLogin(rawInput)
      if (user.email) recordSuccessfulLogin(user.email)

      const resolvedEmail = isEnteredEmail
        ? lowerInput
        : user.email === 'admin@drstraders.com' && (user.phone || phone10)
        ? user.phone || phone10
        : user.email

      return { id: user.id, email: resolvedEmail, name: user.name, role: user.role, phone: user.phone }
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
          (user as any).phone = newUser.phone || null;
        } else {
          user.id = existingUser.id;
          (user as any).role = isOwner ? 'admin' : existingUser.role;
          (user as any).phone = existingUser.phone || null;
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
        token.phone = (user as any).phone || null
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
        ;(session.user as any).phone = token.phone || null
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
