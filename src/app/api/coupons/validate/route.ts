import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const { code, orderAmount } = await req.json()

  const coupon = await prisma.coupon.findFirst({
    where: { code: code.toUpperCase(), isActive: true },
  })

  if (!coupon) return NextResponse.json({ valid: false, message: 'Invalid coupon code' })
  if (coupon.expiresAt && coupon.expiresAt < new Date()) return NextResponse.json({ valid: false, message: 'Coupon expired' })
  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) return NextResponse.json({ valid: false, message: 'Coupon usage limit reached' })
  if (orderAmount < coupon.minOrder) return NextResponse.json({ valid: false, message: `Minimum order ₹${coupon.minOrder} required` })

  const discount = coupon.type === 'percentage' ? (orderAmount * coupon.value / 100) : coupon.value

  return NextResponse.json({ valid: true, discount: Math.round(discount), code: coupon.code })
}
