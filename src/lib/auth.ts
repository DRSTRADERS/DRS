import { NextAuthOptions } from 'next-auth'
import CredentialsProvider from 'next-auth/providers/credentials'
import GoogleProvider from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from './prisma'
import { getAuthSecret } from './authSecret'
import { unsealOtpToken, verifyOtpHash } from './otpCrypto'
import {
  OWNER_EMAILS,
  findWorkerByEmail,
  type StaffPermission,
} from './staffAccess'

const authSecret = getAuthSecret()

export { OWNER_EMAILS }

async function resolveAccountRoleAndWorker(
  email?: string | null,
  existingDbRole?: string | null
): Promise<{
  role: string
  workerPermissions: StaffPermission[]
  workerDesignation: string | null
  workerName: string | null
}> {
  const lower = (email || '').trim().toLowerCase()
  if ((lower && OWNER_EMAILS.includes(lower)) || existingDbRole === 'admin') {
    return {
      role: 'admin',
      workerPermissions: [],
      workerDesignation: 'Owner / Super Admin',
      workerName: null,
    }
  }
  if (lower) {
    const worker = await findWorkerByEmail(lower)
    if (worker) {
      if (worker.isActive) {
        return {
          role: 'worker',
          workerPermissions: worker.permissions,
          workerDesignation: worker.designation,
          workerName: worker.name,
        }
      }
      return {
        role: 'customer',
        workerPermissions: [],
        workerDesignation: null,
        workerName: null,
      }
    }
  }
  const safeRole = existingDbRole === 'worker' ? 'customer' : existingDbRole || 'customer'
  return {
    role: safeRole,
    workerPermissions: [],
    workerDesignation: null,
    workerName: null,
  }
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

function normalizeLockKey(identifier: string): string {
  const trimmed = identifier.toLowerCase().trim()
  if (!trimmed.includes('@')) {
    const digits = trimmed.replace(/[^0-9]/g, '')
    if (digits.length >= 10) {
      return `phone:${digits.slice(-10)}`
    }
  }
  return trimmed
}

function checkLoginAttempt(identifier: string): { allowed: boolean; remainingMinutes?: number } {
  const key = normalizeLockKey(identifier)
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
  const key = normalizeLockKey(identifier)
  const record = failedLoginAttempts.get(key) || { count: 0, lockUntil: 0 }
  record.count += 1

  if (record.count >= 5) {
    record.lockUntil = Date.now() + 15 * 60 * 1000 // 15-minute lock
    console.warn(`[Security Alert] Account locked due to repeated failed logins: "${key}"`)
  }

  failedLoginAttempts.set(key, record)
}

function recordSuccessfulLogin(identifier: string): void {
  const key = normalizeLockKey(identifier)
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

        const parsed = unsealOtpToken<{ id: string; uid?: string | null; oh: string; exp: number; jti: string }>(otpToken)
        if (!parsed || !parsed.id || !parsed.oh || !parsed.jti) {
          throw new Error('Invalid or tampered OTP session token.')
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

        const otpMatch = verifyOtpHash(cleanOtp, parsed.jti, parsed.oh)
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
          const activeWorker = isValidEmail ? await findWorkerByEmail(lowerId) : null
          const randomPwd = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12)
          otpUser = await prisma.user.create({
            data: {
              email: isValidEmail ? lowerId : `phone_${p10}@drstraders.local`,
              phone: !isValidEmail && p10 ? p10 : null,
              name:
                activeWorker?.name ||
                (isValidEmail ? rawId.split('@')[0] : `Customer ${p10}`),
              password: randomPwd,
              role: activeWorker?.isActive ? 'worker' : 'customer',
            },
          })
        }

        const resolvedOtpEmail = isLoginEmail
          ? lowerId
          : otpUser.email === 'admin@drstraders.com' && otpUser.phone
          ? otpUser.phone
          : otpUser.email

        const resolvedAccess = await resolveAccountRoleAndWorker(
          isLoginEmail ? lowerId : otpUser.email,
          otpUser.role
        )

        return {
          id: otpUser.id,
          email: resolvedOtpEmail,
          name: resolvedAccess.workerName || otpUser.name,
          role: resolvedAccess.role,
          workerPermissions: resolvedAccess.workerPermissions,
          workerDesignation: resolvedAccess.workerDesignation,
          phone: otpUser.phone,
          authVerified: true,
        }
      }

      if (!credentials?.email || !credentials?.password) return null
      
      const rawInput = (credentials.email || '').trim()
      const lowerInput = rawInput.toLowerCase()
      const cleanPhone = rawInput.replace(/[^0-9]/g, '')
      const phone10 = cleanPhone ? cleanPhone.slice(-10) : ''
      const isOwner = isOwnerIdentifier(rawInput)

      // Brute-force protection check (normalized across phone/email/owner aliases)
      const lockCheck = checkLoginAttempt(rawInput)
      const ownerLockCheck = isOwner ? checkLoginAttempt('__owner_global__') : { allowed: true }
      if (!lockCheck.allowed || !ownerLockCheck.allowed) {
        const mins = lockCheck.remainingMinutes || ownerLockCheck.remainingMinutes || 15
        console.warn(`[Security Alert] Rejected login for locked account: "${rawInput}"`)
        throw new Error(`Account temporarily locked due to multiple failed login attempts. Please try again in ${mins} minutes.`)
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
        if (isOwner) recordFailedLogin('__owner_global__')
        return null
      }

      // Check resolved user lockouts (blocks switching aliases after lockout)
      const userEmailLock = user.email ? checkLoginAttempt(user.email) : { allowed: true }
      const userPhoneLock = user.phone ? checkLoginAttempt(user.phone) : { allowed: true }
      if (!userEmailLock.allowed || !userPhoneLock.allowed) {
        const mins = userEmailLock.remainingMinutes || userPhoneLock.remainingMinutes || 15
        throw new Error(`Account temporarily locked due to multiple failed login attempts. Please try again in ${mins} minutes.`)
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
        if (user.phone) recordFailedLogin(user.phone)
        if (isOwner || isUserOwner) recordFailedLogin('__owner_global__')
        return null
      }

      // Successful authentication: preserve the original login email when authenticating via owner fallback
      recordSuccessfulLogin(rawInput)
      if (user.email) recordSuccessfulLogin(user.email)
      if (user.phone) recordSuccessfulLogin(user.phone)
      if (isOwner || isUserOwner) recordSuccessfulLogin('__owner_global__')

      const resolvedEmail = isEnteredEmail
        ? lowerInput
        : user.email === 'admin@drstraders.com' && (user.phone || phone10)
        ? user.phone || phone10
        : user.email

      const resolvedAccess = await resolveAccountRoleAndWorker(
        isEnteredEmail ? lowerInput : user.email,
        user.role
      )

      return {
        id: user.id,
        email: resolvedEmail,
        name: resolvedAccess.workerName || user.name,
        role: resolvedAccess.role,
        workerPermissions: resolvedAccess.workerPermissions,
        workerDesignation: resolvedAccess.workerDesignation,
        phone: user.phone,
        authVerified: false,
      }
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
      const resolvedWorker = !isOwner && lowerEmail ? await findWorkerByEmail(lowerEmail) : null
      const activeWorkerRole = resolvedWorker?.isActive ? 'worker' : null

      if (account?.provider === 'google') {
        const existingUser = await prisma.user.findUnique({
          where: { email: user.email as string }
        })
        const targetRole = isOwner
          ? 'admin'
          : activeWorkerRole || (existingUser?.role === 'admin' ? 'admin' : 'customer')

        if (!existingUser) {
          const randomPassword = await bcrypt.hash(crypto.randomBytes(32).toString('hex'), 12)
          const newUser = await prisma.user.create({
            data: {
              email: user.email as string,
              name: resolvedWorker?.name || user.name,
              password: randomPassword,
              role: targetRole,
            }
          })
          user.id = newUser.id;
          (user as any).role = targetRole;
          (user as any).workerPermissions = activeWorkerRole ? resolvedWorker?.permissions || [] : [];
          (user as any).workerDesignation = activeWorkerRole ? resolvedWorker?.designation || null : null;
          (user as any).phone = newUser.phone || null;
          (user as any).authVerified = true;
        } else {
          if (existingUser.role !== targetRole && existingUser.role !== 'admin') {
            try {
              await prisma.user.update({
                where: { id: existingUser.id },
                data: { role: targetRole },
              })
            } catch {}
          }
          user.id = existingUser.id;
          (user as any).role = targetRole;
          (user as any).workerPermissions = activeWorkerRole ? resolvedWorker?.permissions || [] : [];
          (user as any).workerDesignation = activeWorkerRole ? resolvedWorker?.designation || null : null;
          (user as any).phone = existingUser.phone || null;
          (user as any).authVerified = true;
        }
      } else if (isOwner) {
        (user as any).role = 'admin';
      } else if (activeWorkerRole) {
        (user as any).role = 'worker';
        (user as any).workerPermissions = resolvedWorker?.permissions || [];
        (user as any).workerDesignation = resolvedWorker?.designation || null;
      }
      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as any).role
        token.id = user.id
        token.phone = (user as any).phone || null
        token.authVerified = Boolean((user as any).authVerified)
        token.workerPermissions = Array.isArray((user as any).workerPermissions)
          ? (user as any).workerPermissions
          : []
        token.workerDesignation = (user as any).workerDesignation || null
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
        ;(session.user as any).authVerified = Boolean(token.authVerified)
        ;(session.user as any).workerPermissions = Array.isArray(token.workerPermissions)
          ? token.workerPermissions
          : []
        ;(session.user as any).workerDesignation = token.workerDesignation || null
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
