import Razorpay from 'razorpay'
import crypto from 'crypto'

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
})

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID && 
    process.env.RAZORPAY_KEY_SECRET &&
    process.env.RAZORPAY_KEY_ID !== 'rzp_test_xxxxxxxxxxxxxx'
  )
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  if (!signature || !process.env.RAZORPAY_KEY_SECRET) return false
  const text = `${orderId}|${paymentId}`
  const expectedSignature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(text)
    .digest('hex')

  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expectedSignature)
  if (sigBuf.length !== expBuf.length) return false
  return crypto.timingSafeEqual(sigBuf, expBuf)
}

export async function createRazorpayOrder(amountInRupees: number, orderId: string) {
  const amountInPaise = Math.round(amountInRupees * 100)
  return razorpay.orders.create({
    amount: amountInPaise, // strictly in paise: ₹1 = 100 paise
    currency: 'INR',
    receipt: orderId.slice(0, 40),
    notes: { brand: 'DRS TRADERS' },
  })
}
