import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const couponRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkCouponRateLimit(ip: string): boolean {
  const now = Date.now()
  if (couponRateLimitMap.size > 500) {
    Array.from(couponRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 10 * 60 * 1000) couponRateLimitMap.delete(k)
    })
  }
  const rec = couponRateLimitMap.get(ip)
  if (!rec || now - rec.firstAttempt > 10 * 60 * 1000) {
    couponRateLimitMap.set(ip, { count: 1, firstAttempt: now })
    return true
  }
  if (rec.count >= 20) return false
  rec.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const clientIp = req.headers.get('x-real-ip') || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (!checkCouponRateLimit(clientIp)) {
      return NextResponse.json(
        { valid: false, message: 'Too many coupon attempts. Please wait a few minutes.' },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => ({}))
    const { code, orderAmount } = body

    if (!code || typeof code !== 'string') {
      return NextResponse.json({ valid: false, message: 'Coupon code is required' }, { status: 400 })
    }

    const cleanCode = code.trim().toUpperCase()
    const amount = Number(orderAmount) || 0

    const coupon = await prisma.coupon.findFirst({
      where: { code: cleanCode, isActive: true },
    })

    if (!coupon) return NextResponse.json({ valid: false, message: 'Invalid coupon code' })
    if (coupon.expiresAt && coupon.expiresAt < new Date()) return NextResponse.json({ valid: false, message: 'Coupon expired' })
    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) return NextResponse.json({ valid: false, message: 'Coupon usage limit reached' })
    if (amount < coupon.minOrder) return NextResponse.json({ valid: false, message: `Minimum order ₹${coupon.minOrder} required` })

    const rawDiscount = coupon.type === 'percentage' ? (amount * coupon.value / 100) : coupon.value
    const capped = amount > 0 ? Math.min(amount, Math.round(rawDiscount)) : Math.round(rawDiscount)

    return NextResponse.json(
      { valid: true, discount: Math.max(0, capped), code: coupon.code },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error: any) {
    return NextResponse.json({ valid: false, message: 'Failed to validate coupon' }, { status: 500 })
  }
}
