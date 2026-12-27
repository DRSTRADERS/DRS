import { NextRequest, NextResponse } from 'next/server'
import { createRazorpayOrder, isRazorpayConfigured } from '@/lib/razorpay'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null)
    const orderId = body?.orderId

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

    if (order.status === 'cancelled') {
      return NextResponse.json({ error: 'Cannot pay for a cancelled order' }, { status: 400 })
    }

    if (order.paymentMode !== 'razorpay') {
      return NextResponse.json({ error: 'Online payment is not enabled for this order mode' }, { status: 400 })
    }

    if (!isRazorpayConfigured()) {
      return NextResponse.json({ 
        error: 'Online payment gateway is being updated. Please select Cash on Delivery (COD) or reach out via WhatsApp (+91 6374966736).' 
      }, { status: 503 })
    }

    if (order.total <= 0) {
      return NextResponse.json({ error: 'Invalid order amount' }, { status: 400 })
    }

    // Pass order.total (in INR) directly - createRazorpayOrder safely converts to paise exactly once
    const razorpayOrder = await createRazorpayOrder(order.total, order.id)

    // 3. Cryptographically bind the Razorpay order ID to the database order
    await prisma.order.update({
      where: { id: order.id },
      data: { razorpayOrderId: razorpayOrder.id },
    })

    return NextResponse.json({
      razorpayOrder,
      keyId: process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '',
    })
  } catch (error: any) {
    console.error('Payment Order Creation Error:', error)
    return NextResponse.json({ 
      error: 'Failed to create payment order securely' 
    }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
