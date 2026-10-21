import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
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

    const discount = coupon.type === 'percentage' ? (amount * coupon.value / 100) : coupon.value

    return NextResponse.json({ valid: true, discount: Math.round(discount), code: coupon.code })
  } catch (error: any) {
    return NextResponse.json({ valid: false, message: 'Failed to validate coupon' }, { status: 500 })
  }
}
