import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const settings = await prisma.siteSettings.findMany()
  const map = Object.fromEntries(settings.map((s) => [s.key, s.value]))
  return NextResponse.json({ settings: map })
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return NextResponse.json({ error: 'Invalid settings payload' }, { status: 400 })
  }

  const updates = Object.entries(body)

  for (const [key, rawValue] of updates) {
    if (!key || typeof key !== 'string' || key.length > 100) continue
    const value = rawValue === null || rawValue === undefined ? '' : String(rawValue)

    if ((key === 'ga_measurement_id' || key === 'google_analytics_id') && value.trim()) {
      if (!/^[A-Za-z0-9_-]+$/.test(value.trim())) {
        return NextResponse.json(
          { error: 'Invalid Google Analytics Measurement ID format (expected e.g. G-XXXXXXXXXX)' },
          { status: 400 }
        )
      }
    }

    await prisma.siteSettings.upsert({
      where: { key },
      update: { value: value.trim() },
      create: { key, value: value.trim() },
    })
  }

  return NextResponse.json({ success: true })
}
