import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await verifyAdmin(req, 'coupons'))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const existing = await prisma.coupon.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ error: 'Coupon not found' }, { status: 404 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }

    const updateData: any = {}

    if (body.code !== undefined) {
      const rawCode = typeof body.code === 'string' ? body.code.trim().toUpperCase() : ''
      if (!/^[A-Z0-9_-]{2,30}$/.test(rawCode)) {
        return NextResponse.json({ error: 'Invalid coupon code format.' }, { status: 400 })
      }
      updateData.code = rawCode
    }

    const nextType = body.type !== undefined ? (body.type === 'fixed' ? 'fixed' : 'percentage') : existing.type
    if (body.type !== undefined) updateData.type = nextType

    if (body.value !== undefined) {
      const value = Number(body.value)
      if (!Number.isFinite(value) || value <= 0) {
        return NextResponse.json({ error: 'Discount value must be greater than 0.' }, { status: 400 })
      }
      if (nextType === 'percentage' && value > 100) {
        return NextResponse.json({ error: 'Percentage discount cannot exceed 100%.' }, { status: 400 })
      }
      updateData.value = value
    } else if (nextType === 'percentage' && existing.value > 100) {
      return NextResponse.json({ error: 'Percentage discount cannot exceed 100%.' }, { status: 400 })
    }

    if (body.minOrder !== undefined) {
      const minOrder = body.minOrder === '' ? 0 : Number(body.minOrder)
      if (!Number.isFinite(minOrder) || minOrder < 0) {
        return NextResponse.json({ error: 'Minimum order must be 0 or greater.' }, { status: 400 })
      }
      updateData.minOrder = minOrder
    }

    if (body.maxUses !== undefined) {
      if (body.maxUses === null || body.maxUses === '') {
        updateData.maxUses = null
      } else {
        const parsedMax = parseInt(String(body.maxUses), 10)
        if (!Number.isFinite(parsedMax) || parsedMax < 1) {
          return NextResponse.json({ error: 'Maximum uses must be at least 1.' }, { status: 400 })
        }
        updateData.maxUses = parsedMax
      }
    }

    if (body.expiresAt !== undefined) {
      if (!body.expiresAt) {
        updateData.expiresAt = null
      } else {
        const parsedDate = new Date(body.expiresAt)
        if (Number.isNaN(parsedDate.getTime())) {
          return NextResponse.json({ error: 'Invalid expiration date.' }, { status: 400 })
        }
        updateData.expiresAt = parsedDate
      }
    }

    if (body.isActive !== undefined) {
      updateData.isActive = Boolean(body.isActive)
    }

    const coupon = await prisma.coupon.update({
      where: { id: params.id },
      data: updateData,
    })

    try {
      revalidatePath('/account')
      revalidatePath('/cart')
      revalidatePath('/checkout')
      revalidatePath('/admin/coupons')
    } catch {}

    return NextResponse.json({ coupon })
  } catch (error: any) {
    if (error?.code === 'P2002') {
      return NextResponse.json({ error: 'A coupon with this code already exists.' }, { status: 409 })
    }
    console.error('[Admin Coupons PATCH Error]:', error)
    return NextResponse.json({ error: 'Failed to update coupon' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!(await verifyAdmin(req, 'coupons'))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    await prisma.coupon.delete({ where: { id: params.id } })
    try {
      revalidatePath('/account')
      revalidatePath('/cart')
      revalidatePath('/checkout')
      revalidatePath('/admin/coupons')
    } catch {}
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ success: true })
    }
    console.error('[Admin Coupons DELETE Error]:', error)
    return NextResponse.json({ error: 'Failed to delete coupon' }, { status: 500 })
  }
}
