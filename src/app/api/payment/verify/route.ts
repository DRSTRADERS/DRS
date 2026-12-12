import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { verifyRazorpaySignature } from '@/lib/razorpay'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, orderId } = await req.json()

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !orderId) {
      return NextResponse.json({ success: false, error: 'Missing required payment verification parameters' }, { status: 400 })
    }

    // 1. Verify Razorpay cryptographic HMAC SHA256 signature
    const isValid = verifyRazorpaySignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)
    if (!isValid) {
      return NextResponse.json({ success: false, error: 'Invalid payment signature. Transaction rejected.' }, { status: 400 })
    }

    // 2. Fetch the corresponding order and verify cross-order cryptographic binding
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    })

    if (!order) {
      return NextResponse.json({ success: false, error: 'Order not found' }, { status: 404 })
    }

    // Prevent cross-order signature substitution attack
    if (order.razorpayOrderId !== razorpay_order_id) {
      console.error(`SECURITY ALERT: Payment order ID mismatch! DB: ${order.razorpayOrderId}, Payload: ${razorpay_order_id}`)
      return NextResponse.json({ success: false, error: 'Payment signature does not match target order' }, { status: 400 })
    }

    // 3. Update order payment status
    await prisma.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'paid',
        razorpayPaymentId: razorpay_payment_id,
      },
    })

    try {
      revalidatePath('/account')
      revalidatePath('/admin')
      revalidatePath('/admin/orders')
      revalidatePath(`/admin/orders/${order.id}`)
      revalidatePath('/track-order')
    } catch {}

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Payment Verification Error:', error)
    return NextResponse.json({ success: false, error: 'Internal payment verification error' }, { status: 500 })
  }
}
