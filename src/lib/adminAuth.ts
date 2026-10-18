import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

export const ADMIN_EMAILS: string[] = [
  'admin@drstraders.com',
  'rameshganesan338@gmail.com',
]

if (process.env.ADMIN_EMAIL) {
  ADMIN_EMAILS.push(process.env.ADMIN_EMAIL.toLowerCase())
}

export function isOwnerEmail(email?: string | null): boolean {
  if (!email) return false
  return ADMIN_EMAILS.includes(email.trim().toLowerCase())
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
    console.warn('[AdminAuth] getServerSession notice:', sessionErr)
  }

  // 2. Try getToken with JWT fallbacks
  if (req) {
    const tokens = []
    try {
      const t1 = await getToken({ req: req as any, secret: authSecret })
      if (t1) tokens.push(t1)
    } catch {}

    try {
      const t2 = await getToken({ req: req as any, secret: authSecret, cookieName: '__Secure-next-auth.session-token' })
      if (t2) tokens.push(t2)
    } catch {}

    try {
      const t3 = await getToken({ req: req as any, secret: authSecret, cookieName: 'next-auth.session-token' })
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
