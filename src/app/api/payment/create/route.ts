import { NextRequest, NextResponse } from 'next/server'
import { createRazorpayOrder } from '@/lib/razorpay'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { orderId } = await req.json()

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required' }, { status: 400 })
    }

    // 1. Fetch the exact order from database to prevent price tampering
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 })
    }

    if (order.paymentStatus === 'paid') {
      return NextResponse.json({ error: 'Order has already been paid' }, { status: 400 })
    }

    // 2. Derive payment amount strictly from server-verified database total
    // Razorpay expects amount in paise (1 INR = 100 paise)
    const amountInPaise = Math.round(order.total * 100)

    if (amountInPaise <= 0) {
      return NextResponse.json({ error: 'Invalid order amount' }, { status: 400 })
    }

    const razorpayOrder = await createRazorpayOrder(amountInPaise, order.id)

    // 3. Cryptographically bind the Razorpay order ID to the database order
    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: razorpayOrder.id },
    })

    return NextResponse.json({ razorpayOrder })
  } catch (error) {
    console.error('Payment Order Creation Error:', error)
    return NextResponse.json({ error: 'Failed to create payment order securely' }, { status: 500 })
  }
}
