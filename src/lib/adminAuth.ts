import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { cookies } from 'next/headers'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

export const ADMIN_EMAILS: string[] = [
  'admin@drstraders.com',
  'drstraders07@gmail.com',
  'rameshganesan338@gmail.com',
]

if (process.env.ADMIN_EMAIL) {
  ADMIN_EMAILS.push(process.env.ADMIN_EMAIL.toLowerCase())
}

export function isOwnerEmail(email?: string | null): boolean {
  if (!email) return false
  const lower = email.trim().toLowerCase()
  return (
    ADMIN_EMAILS.includes(lower) ||
    lower.includes('drstraders') ||
    lower.includes('rameshganesan')
  )
}

export async function verifyAdmin(req?: NextRequest | Request): Promise<boolean> {
  // 1. Try NextAuth getServerSession (Official standard for Next.js App Router)
  try {
    const session = await getServerSession(authOptions)
    if (session?.user) {
      if ((session.user as any).role === 'admin') return true
      if (isOwnerEmail(session.user.email)) return true
    }
  } catch (sessionErr) {
    // Session check notice
  }

  // 2. Try Next.js next/headers cookies check
  try {
    const cookieStore = cookies()
    const sessionCookie = cookieStore.get('next-auth.session-token')?.value || 
                          cookieStore.get('__Secure-next-auth.session-token')?.value
    if (sessionCookie) {
      // Synthesize request for getToken
      const syntheticReq = {
        headers: {
          cookie: `next-auth.session-token=${sessionCookie}; __Secure-next-auth.session-token=${sessionCookie}`,
        },
        cookies: {
          get: (name: string) => cookieStore.get(name)?.value,
        },
      }
      const token = await getToken({ req: syntheticReq as any, secret: authSecret })
      if (token) {
        if (token.role === 'admin' || isOwnerEmail(token.email as string)) return true
      }
    }
  } catch {}

  // 3. Try getToken with JWT fallbacks on incoming request
  if (req) {
    const rawCookieHeader = req.headers.get('cookie') || ''
    const reqWithCookies = {
      headers: { cookie: rawCookieHeader },
      cookies: (req as any).cookies || {
        get: (name: string) => {
          const match = rawCookieHeader.match(new RegExp(`(^|;\\s*)(${name})=([^;]*)`))
          return match ? { value: match[3] } : undefined
        }
      }
    }

    const tokens = []
    try {
      const t1 = await getToken({ req: reqWithCookies as any, secret: authSecret })
      if (t1) tokens.push(t1)
    } catch {}

    try {
      const t2 = await getToken({ req: reqWithCookies as any, secret: authSecret, cookieName: '__Secure-next-auth.session-token' })
      if (t2) tokens.push(t2)
    } catch {}

    try {
      const t3 = await getToken({ req: reqWithCookies as any, secret: authSecret, cookieName: 'next-auth.session-token' })
      if (t3) tokens.push(t3)
    } catch {}

    for (const token of tokens) {
      if (token.role === 'admin') return true
      if (token.email && isOwnerEmail(token.email as string)) return true
      if (token.email) {
        try {
          const user = await prisma.user.findFirst({
            where: {
              OR: [
                { email: token.email as string },
                { email: (token.email as string).toLowerCase() },
              ],
            },
          })
          if (user?.role === 'admin') return true
        } catch {}
      }
    }
  }

  return false
}
