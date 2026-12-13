import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req, 'coupons'))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    })
    return NextResponse.json(
      { coupons },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error) {
    console.error('[Admin Coupons GET Error]:', error)
    return NextResponse.json({ error: 'Failed to fetch coupons' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  if (!(await verifyAdmin(req, 'coupons'))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const rawCode = typeof body.code === 'string' ? body.code.trim().toUpperCase() : ''
    if (!/^[A-Z0-9_-]{2,30}$/.test(rawCode)) {
      return NextResponse.json(
        { error: 'Coupon code must be 2–30 characters using letters, numbers, hyphens, or underscores.' },
        { status: 400 }
      )
    }

    const type = body.type === 'fixed' ? 'fixed' : 'percentage'
    const value = Number(body.value)
    if (!Number.isFinite(value) || value <= 0) {
      return NextResponse.json({ error: 'Discount value must be greater than 0.' }, { status: 400 })
    }
    if (type === 'percentage' && value > 100) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 100%.' }, { status: 400 })
    }

    const minOrder = body.minOrder !== undefined && body.minOrder !== '' ? Number(body.minOrder) : 0
    if (!Number.isFinite(minOrder) || minOrder < 0) {
      return NextResponse.json({ error: 'Minimum order amount must be 0 or greater.' }, { status: 400 })
    }

    let maxUses: number | null = null
    if (body.maxUses !== undefined && body.maxUses !== null && body.maxUses !== '') {
      const parsedMax = parseInt(String(body.maxUses), 10)
      if (!Number.isFinite(parsedMax) || parsedMax < 1) {
        return NextResponse.json({ error: 'Maximum uses must be at least 1.' }, { status: 400 })
      }
      maxUses = parsedMax
    }

    let expiresAt: Date | null = null
    if (body.expiresAt && typeof body.expiresAt === 'string' && body.expiresAt.trim()) {
      const parsedDate = new Date(body.expiresAt)
      if (Number.isNaN(parsedDate.getTime())) {
        return NextResponse.json({ error: 'Invalid expiration date.' }, { status: 400 })
      }
      expiresAt = parsedDate
    }

    const isActive = body.isActive !== undefined ? Boolean(body.isActive) : true

    const coupon = await prisma.coupon.create({
      data: {
        code: rawCode,
        type,
        value,
        minOrder,
        maxUses,
        expiresAt,
        isActive,
      },
    })

    try {
      revalidatePath('/account')
      revalidatePath('/cart')
      revalidatePath('/checkout')
      revalidatePath('/admin/coupons')
    } catch {}

    return NextResponse.json({ coupon }, { status: 201 })
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'A coupon with this code already exists.' }, { status: 409 })
    }
    console.error('[Admin Coupons POST Error]:', error)
    return NextResponse.json({ error: 'Failed to create coupon' }, { status: 500 })
  }
}
