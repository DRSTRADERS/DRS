import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { verifyOwnerAdmin } from '@/lib/adminAuth'
import {
  OWNER_EMAILS,
  getWorkerAccessList,
  upsertWorkerAccess,
  removeWorkerAccess,
  isOwnerEmail,
} from '@/lib/staffAccess'
import { prisma } from '@/lib/prisma'
import { sendEmail, isEmailConfigured } from '@/lib/email'
import { sanitizePlainText } from '@/lib/sanitize'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function getActorEmail(): Promise<string | undefined> {
  try {
    const session = await getServerSession(authOptions)
    return session?.user?.email || undefined
  } catch {
    return undefined
  }
}

export async function GET(req: NextRequest) {
  if (!(await verifyOwnerAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
  }

  try {
    const workers = await getWorkerAccessList()
    const emails = workers.map((w) => w.email)
    const users =
      emails.length > 0
        ? await prisma.user.findMany({
            where: { email: { in: emails } },
            select: { email: true, role: true, password: true, updatedAt: true },
          })
        : []

    const userMap = new Map(users.map((u) => [u.email.toLowerCase(), u]))

    const enriched = workers.map((w) => {
      const u = userMap.get(w.email)
      return {
        ...w,
        userExists: Boolean(u),
        dbRole: u?.role || 'none',
        hasPassword: Boolean(u?.password && u.password.length > 10),
      }
    })

    return NextResponse.json(
      {
        workers: enriched,
        ownerEmails: OWNER_EMAILS.filter((e) => e !== 'admin@drstraders.com'),
        emailReady: isEmailConfigured(),
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (err) {
    console.error('[Workers GET Error]:', err)
    return NextResponse.json({ error: 'Failed to load worker access list' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyOwnerAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
  }

  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid worker email address.' }, { status: 400 })
    }
    if (isOwnerEmail(email)) {
      return NextResponse.json(
        { error: 'This email is already a Store Owner Admin account.' },
        { status: 400 }
      )
    }

    const name = typeof body.name === 'string' ? sanitizePlainText(body.name).slice(0, 80) : ''
    const designation =
      typeof body.designation === 'string' ? sanitizePlainText(body.designation).slice(0, 60) : 'Store Worker'
    const password = typeof body.password === 'string' ? body.password : ''
    const actorEmail = await getActorEmail()

    const worker = await upsertWorkerAccess({
      email,
      name,
      designation,
      permissions: body.permissions,
      password,
      isActive: body.isActive !== false,
      addedBy: actorEmail,
    })

    let emailSent = false
    if (body.sendInviteEmail && isEmailConfigured()) {
      try {
        const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')
        const permList = worker.permissions.map((p) => p.toUpperCase()).join(', ')
        const res = await sendEmail({
          to: worker.email,
          subject: 'DRS TRADERS — Staff Admin Portal Access Granted',
          html: `
            <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;padding:24px;border:1px solid #e5e7eb;border-radius:16px;">
              <h2 style="color:#4c1d95;margin:0 0 8px;">DRS TRADERS — Staff Admin Access</h2>
              <p style="color:#374151;font-size:14px;">Hello <strong>${worker.name}</strong>,</p>
              <p style="color:#374151;font-size:14px;">
                You have been granted <strong>${worker.designation}</strong> access to the DRS TRADERS Admin Console using your email <strong>${worker.email}</strong>.
              </p>
              <p style="color:#4b5563;font-size:13px;"><strong>Allowed Modules:</strong> ${permList}</p>
              <div style="margin:20px 0;">
                <a href="${appUrl}/admin/login" style="background:#7e22ce;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none;font-weight:bold;display:inline-block;">
                  Open Worker Admin Portal
                </a>
              </div>
              <p style="color:#6b7280;font-size:12px;">
                Sign in with your Google Account (if using Gmail), 6-digit Email OTP, or the password shared by your store owner.
              </p>
            </div>
          `,
        })
        emailSent = Boolean(res?.success)
      } catch (mailErr) {
        console.warn('[Workers POST] Optional invite email failed:', mailErr)
      }
    }

    return NextResponse.json({ worker, emailSent }, { status: 201 })
  } catch (err: any) {
    console.error('[Workers POST Error]:', err)
    return NextResponse.json({ error: err?.message || 'Failed to grant worker access' }, { status: 400 })
  }
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyOwnerAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
  }

  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object' || typeof body.email !== 'string') {
      return NextResponse.json({ error: 'Worker email is required' }, { status: 400 })
    }

    const email = body.email.trim().toLowerCase()
    if (isOwnerEmail(email)) {
      return NextResponse.json({ error: 'Owner Admin accounts cannot be modified here.' }, { status: 400 })
    }

    const worker = await upsertWorkerAccess({
      email,
      name: typeof body.name === 'string' ? sanitizePlainText(body.name).slice(0, 80) : undefined,
      designation:
        typeof body.designation === 'string' ? sanitizePlainText(body.designation).slice(0, 60) : undefined,
      permissions: body.permissions,
      password: typeof body.password === 'string' ? body.password : undefined,
      isActive: typeof body.isActive === 'boolean' ? body.isActive : undefined,
    })

    return NextResponse.json({ worker })
  } catch (err: any) {
    console.error('[Workers PATCH Error]:', err)
    return NextResponse.json({ error: err?.message || 'Failed to update worker access' }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await verifyOwnerAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Store Owner Admin access required' }, { status: 403 })
  }

  try {
    const urlEmail = new URL(req.url).searchParams.get('email')
    const body = urlEmail ? null : await req.json().catch(() => null)
    const targetEmail = (urlEmail || body?.email || '').toString().trim().toLowerCase()

    if (!targetEmail) {
      return NextResponse.json({ error: 'Worker email is required' }, { status: 400 })
    }

    const removed = await removeWorkerAccess(targetEmail)
    return NextResponse.json({ removed, email: targetEmail })
  } catch (err: any) {
    console.error('[Workers DELETE Error]:', err)
    return NextResponse.json({ error: err?.message || 'Failed to revoke worker access' }, { status: 400 })
  }
}
