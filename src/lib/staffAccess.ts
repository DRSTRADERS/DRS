import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { prisma } from './prisma'
import {
  type StaffPermission,
  type StaffPermissionMeta,
  type WorkerAccessEntry,
  STAFF_PERMISSIONS_META,
  ALL_STAFF_PERMISSIONS,
  DEFAULT_WORKER_PERMISSIONS,
  STAFF_ROLE_PRESETS,
  sanitizePermissions,
  requiredPermissionForAdminPath,
} from './staffPermissions'

export {
  type StaffPermission,
  type StaffPermissionMeta,
  type WorkerAccessEntry,
  STAFF_PERMISSIONS_META,
  ALL_STAFF_PERMISSIONS,
  DEFAULT_WORKER_PERMISSIONS,
  STAFF_ROLE_PRESETS,
  sanitizePermissions,
  requiredPermissionForAdminPath,
}

export const WORKER_SETTINGS_KEY = 'worker_access_list'

export const OWNER_EMAILS: string[] = [
  'admin@drstraders.com',
  'drstraders07@gmail.com',
  'rameshganesan338@gmail.com',
]

if (process.env.ADMIN_EMAIL) {
  const envEmail = process.env.ADMIN_EMAIL.trim().toLowerCase()
  if (envEmail && !OWNER_EMAILS.includes(envEmail)) {
    OWNER_EMAILS.push(envEmail)
  }
}

export function isOwnerEmail(email?: string | null): boolean {
  if (!email) return false
  return OWNER_EMAILS.includes(email.trim().toLowerCase())
}

function normalizeWorkerEntry(raw: any): WorkerAccessEntry | null {
  if (!raw || typeof raw !== 'object' || typeof raw.email !== 'string') return null
  const email = raw.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null
  return {
    email,
    name: typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim().slice(0, 80) : email.split('@')[0],
    designation:
      typeof raw.designation === 'string' && raw.designation.trim()
        ? raw.designation.trim().slice(0, 60)
        : 'Store Worker',
    permissions: sanitizePermissions(raw.permissions),
    isActive: raw.isActive !== false,
    addedBy: typeof raw.addedBy === 'string' ? raw.addedBy : undefined,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : new Date().toISOString(),
  }
}

export async function getWorkerAccessList(): Promise<WorkerAccessEntry[]> {
  try {
    const row = await prisma.siteSettings.findUnique({
      where: { key: WORKER_SETTINGS_KEY },
    })
    if (!row?.value) return []
    const parsed = JSON.parse(row.value)
    if (!Array.isArray(parsed)) return []
    return parsed.map(normalizeWorkerEntry).filter((item): item is WorkerAccessEntry => Boolean(item))
  } catch (err) {
    console.error('[StaffAccess] Failed to read worker access list:', err)
    return []
  }
}

export async function saveWorkerAccessList(list: WorkerAccessEntry[]): Promise<void> {
  const serialized = JSON.stringify(list)
  await prisma.siteSettings.upsert({
    where: { key: WORKER_SETTINGS_KEY },
    update: { value: serialized },
    create: { key: WORKER_SETTINGS_KEY, value: serialized },
  })
}

export async function findWorkerByEmail(email?: string | null): Promise<WorkerAccessEntry | null> {
  if (!email) return null
  const lower = email.trim().toLowerCase()
  if (!lower) return null
  const list = await getWorkerAccessList()
  return list.find((w) => w.email === lower) || null
}

export async function findActiveWorkerByEmail(email?: string | null): Promise<WorkerAccessEntry | null> {
  const entry = await findWorkerByEmail(email)
  if (!entry || !entry.isActive) return null
  return entry
}

export async function upsertWorkerAccess(params: {
  email: string
  name?: string
  designation?: string
  permissions?: unknown
  password?: string
  isActive?: boolean
  addedBy?: string
}): Promise<WorkerAccessEntry> {
  const lowerEmail = params.email.trim().toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lowerEmail)) {
    throw new Error('Please enter a valid worker email address.')
  }
  if (isOwnerEmail(lowerEmail)) {
    throw new Error('This email already belongs to a Store Owner Admin account.')
  }

  const now = new Date().toISOString()
  const list = await getWorkerAccessList()
  const existingIdx = list.findIndex((w) => w.email === lowerEmail)
  const prev = existingIdx >= 0 ? list[existingIdx] : null

  const cleanName =
    params.name && params.name.trim()
      ? params.name.trim().slice(0, 80)
      : prev?.name || lowerEmail.split('@')[0]
  const cleanDesignation =
    params.designation && params.designation.trim()
      ? params.designation.trim().slice(0, 60)
      : prev?.designation || 'Store Worker'
  const cleanPermissions =
    params.permissions !== undefined
      ? sanitizePermissions(params.permissions)
      : prev?.permissions || [...DEFAULT_WORKER_PERMISSIONS]
  const nextActive = params.isActive !== undefined ? Boolean(params.isActive) : prev?.isActive ?? true

  const entry: WorkerAccessEntry = {
    email: lowerEmail,
    name: cleanName,
    designation: cleanDesignation,
    permissions: cleanPermissions,
    isActive: nextActive,
    addedBy: prev?.addedBy || params.addedBy,
    createdAt: prev?.createdAt || now,
    updatedAt: now,
  }

  if (existingIdx >= 0) {
    list[existingIdx] = entry
  } else {
    list.unshift(entry)
  }

  const existingUser = await prisma.user.findFirst({
    where: { email: { equals: lowerEmail, mode: 'insensitive' } },
  })

  const rawPassword = typeof params.password === 'string' ? params.password.trim() : ''
  if (rawPassword && rawPassword.length < 6) {
    throw new Error('Worker password must be at least 6 characters long (or leave blank for Google / Email OTP login).')
  }

  const targetRole = nextActive ? 'worker' : 'customer'
  if (existingUser) {
    const updateData: any = {
      role: targetRole,
      name: cleanName,
    }
    if (rawPassword) {
      updateData.password = await bcrypt.hash(rawPassword, 12)
    }
    await prisma.user.update({
      where: { id: existingUser.id },
      data: updateData,
    })
  } else {
    const passwordToHash = rawPassword || crypto.randomBytes(32).toString('hex')
    const passwordHash = await bcrypt.hash(passwordToHash, 12)
    await prisma.user.create({
      data: {
        email: lowerEmail,
        name: cleanName,
        password: passwordHash,
        role: targetRole,
      },
    })
  }

  await saveWorkerAccessList(list)
  return entry
}

export async function removeWorkerAccess(email: string): Promise<boolean> {
  const lowerEmail = email.trim().toLowerCase()
  if (isOwnerEmail(lowerEmail)) {
    throw new Error('Owner accounts cannot be removed from Worker Access.')
  }

  const list = await getWorkerAccessList()
  const filtered = list.filter((w) => w.email !== lowerEmail)
  const existed = filtered.length !== list.length

  await saveWorkerAccessList(filtered)

  const existingUser = await prisma.user.findFirst({
    where: { email: { equals: lowerEmail, mode: 'insensitive' } },
  })
  if (existingUser && existingUser.role === 'worker') {
    await prisma.user.update({
      where: { id: existingUser.id },
      data: { role: 'customer' },
    })
  }

  return existed
}
