import { NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  try {
    const now = new Date()
    const rawCoupons = await prisma.coupon.findMany({
      where: {
        isActive: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
      orderBy: [{ value: 'desc' }, { createdAt: 'desc' }],
    })

    const coupons = rawCoupons
      .filter((c) => c.maxUses === null || c.usedCount < c.maxUses)
      .map((c) => ({
        id: c.id,
        code: c.code,
        type: c.type,
        value: c.value,
        minOrder: c.minOrder,
        expiresAt: c.expiresAt ? c.expiresAt.toISOString() : null,
      }))

    return NextResponse.json(
      { coupons },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error) {
    console.error('[Public Coupons GET Error]:', error)
    return NextResponse.json({ error: 'Failed to load offers' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
