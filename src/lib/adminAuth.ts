import { NextRequest } from 'next/server'
import { getServerSession } from 'next-auth'
import { getToken } from 'next-auth/jwt'
import { authOptions } from '@/lib/auth'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { cookies } from 'next/headers'
import { getAuthSecret } from '@/lib/authSecret'
import {
  OWNER_EMAILS,
  isOwnerEmail,
  findActiveWorkerByEmail,
  ALL_STAFF_PERMISSIONS,
  type StaffPermission,
} from '@/lib/staffAccess'

const authSecret = getAuthSecret()

export const ADMIN_EMAILS: string[] = OWNER_EMAILS
export { isOwnerEmail }

export interface ResolvedAdminContext {
  authorized: boolean
  isOwner: boolean
  role: 'admin' | 'worker' | 'none'
  email: string
  name: string
  designation: string
  permissions: StaffPermission[]
}

async function extractCandidateIdentities(
  req?: NextRequest | Request
): Promise<Array<{ email?: string; role?: string }>> {
  const candidates: Array<{ email?: string; role?: string }> = []

  // 1. NextAuth getServerSession
  try {
    const session = await getServerSession(authOptions)
    if (session?.user) {
      candidates.push({
        email: session.user.email || undefined,
        role: (session.user as any).role,
      })
    }
  } catch {}

  // 2. next/headers cookies fallback
  try {
    const cookieStore = cookies()
    const sessionCookie =
      cookieStore.get('next-auth.session-token')?.value ||
      cookieStore.get('__Secure-next-auth.session-token')?.value
    if (sessionCookie) {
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
        candidates.push({
          email: (token.email as string) || undefined,
          role: token.role as string | undefined,
        })
      }
    }
  } catch {}

  // 3. Incoming Request cookies fallback
  if (req) {
    const rawCookieHeader = req.headers.get('cookie') || ''
    const reqWithCookies = {
      headers: { cookie: rawCookieHeader },
      cookies: (req as any).cookies || {
        get: (name: string) => {
          const match = rawCookieHeader.match(new RegExp(`(^|;\\s*)(${name})=([^;]*)`))
          return match ? { value: match[3] } : undefined
        },
      },
    }

    for (const cookieName of [undefined, '__Secure-next-auth.session-token', 'next-auth.session-token']) {
      try {
        const token = await getToken(
          cookieName
            ? { req: reqWithCookies as any, secret: authSecret, cookieName }
            : { req: reqWithCookies as any, secret: authSecret }
        )
        if (token) {
          candidates.push({
            email: (token.email as string) || undefined,
            role: token.role as string | undefined,
          })
        }
      } catch {}
    }
  }

  return candidates
}

/**
 * Resolves live authorization context from server session + live database worker access list.
 */
export async function resolveServerAdminContext(): Promise<ResolvedAdminContext> {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return {
        authorized: false,
        isOwner: false,
        role: 'none',
        email: '',
        name: '',
        designation: '',
        permissions: [],
      }
    }

    const email = (session.user.email || '').trim()
    const name = session.user.name || 'Staff Member'
    const sessionRole = (session.user as any).role

    if (sessionRole === 'admin' || isOwnerEmail(email)) {
      return {
        authorized: true,
        isOwner: true,
        role: 'admin',
        email,
        name: session.user.name || 'Owner Admin',
        designation: 'Owner / Super Admin',
        permissions: [...ALL_STAFF_PERMISSIONS],
      }
    }

    if (email) {
      try {
        const worker = await findActiveWorkerByEmail(email)
        if (worker) {
          return {
            authorized: true,
            isOwner: false,
            role: 'worker',
            email: worker.email,
            name: worker.name || name,
            designation: worker.designation || 'Store Worker',
            permissions: worker.permissions,
          }
        }
      } finally {
        await releaseIdlePrisma()
      }
    }
  } catch (err) {
    console.error('[AdminAuth] Failed to resolve server context:', err)
  }

  return {
    authorized: false,
    isOwner: false,
    role: 'none',
    email: '',
    name: '',
    designation: '',
    permissions: [],
  }
}

/**
 * Strictly requires Owner / Full Admin access (blocks worker accounts).
 * Used for Store Settings, API keys/secrets, and Worker Access management.
 */
export async function verifyOwnerAdmin(req?: NextRequest | Request): Promise<boolean> {
  const candidates = await extractCandidateIdentities(req)

  for (const cand of candidates) {
    if (cand.role === 'admin' || isOwnerEmail(cand.email)) {
      return true
    }
    if (cand.email) {
      try {
        const user = await prisma.user.findFirst({
          where: { email: { equals: cand.email, mode: 'insensitive' } },
          select: { role: true },
        })
        if (user?.role === 'admin') return true
      } catch {}
    }
  }

  return false
}

/**
 * Verifies Owner Admin OR an active authorized Worker (optionally checking specific module permission).
 * Always validates worker active status and permissions against live SiteSettings so pauses/revokes take effect immediately.
 */
export async function verifyAdmin(
  req?: NextRequest | Request,
  requiredPermission?: StaffPermission
): Promise<boolean> {
  const candidates = await extractCandidateIdentities(req)

  for (const cand of candidates) {
    if (cand.role === 'admin' || isOwnerEmail(cand.email)) {
      return true
    }

    if (cand.email) {
      try {
        const dbUser = await prisma.user.findFirst({
          where: { email: { equals: cand.email, mode: 'insensitive' } },
          select: { role: true, email: true },
        })
        if (dbUser?.role === 'admin') return true

        const worker = await findActiveWorkerByEmail(dbUser?.email || cand.email)
        if (worker) {
          if (!requiredPermission) return true
          if (worker.permissions.includes(requiredPermission)) return true
        }
      } catch {}
    }
  }

  return false
}
