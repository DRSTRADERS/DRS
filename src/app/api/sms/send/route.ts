import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { 
  sendSms, 
  sendOtpSms, 
  sendOrderPlacedSms, 
  sendOrderShippedSms, 
  sendOrderDeliveredSms,
  isSmsConfigured, 
  getSmsProvider 
} from '@/lib/sms'
import { isOwnerEmail } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'

export async function POST(req: NextRequest) {
  try {
    // Authorization: Admin session OR internal API Secret
    const session = await getServerSession(authOptions)
    const authHeader = req.headers.get('authorization')
    const internalSecret = req.headers.get('x-internal-secret')
    
    const isInternalAuth = 
      (internalSecret && process.env.NEXTAUTH_SECRET && internalSecret === process.env.NEXTAUTH_SECRET) ||
      (authHeader && process.env.NEXTAUTH_SECRET && authHeader === `Bearer ${process.env.NEXTAUTH_SECRET}`)

    const isAdmin = session && ((session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email))

    if (!isAdmin && !isInternalAuth) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required' }, { status: 401 })
    }

    const payload = await req.json()
    const { phone, to, message, type, orderNumber, total, customerName, courierName, trackingNumber, otp } = payload
    const recipientPhone = phone || to

    if (!recipientPhone) {
      return NextResponse.json({ error: 'Missing recipient phone number' }, { status: 400 })
    }

    let result

    switch (type) {
      case 'otp':
        if (!otp) return NextResponse.json({ error: 'Missing otp value' }, { status: 400 })
        result = await sendOtpSms({ phone: recipientPhone, otp })
        break

      case 'order_placed':
        if (!orderNumber || !total) {
          return NextResponse.json({ error: 'Missing orderNumber or total for order_placed SMS' }, { status: 400 })
        }
        result = await sendOrderPlacedSms({
          phone: recipientPhone,
          orderNumber,
          total: Number(total),
          customerName: customerName || 'Customer',
        })
        break

      case 'order_shipped':
        if (!orderNumber) return NextResponse.json({ error: 'Missing orderNumber' }, { status: 400 })
        result = await sendOrderShippedSms({
          phone: recipientPhone,
          orderNumber,
          courierName,
          trackingNumber,
        })
        break

      case 'order_delivered':
        if (!orderNumber) return NextResponse.json({ error: 'Missing orderNumber' }, { status: 400 })
        result = await sendOrderDeliveredSms({
          phone: recipientPhone,
          orderNumber,
        })
        break

      case 'custom':
      default:
        if (!message) return NextResponse.json({ error: 'Missing SMS message body' }, { status: 400 })
        result = await sendSms({ phone: recipientPhone, message })
        break
    }

    return NextResponse.json({
      ...result,
      configured: isSmsConfigured(),
      provider: getSmsProvider(),
    })
  } catch (error: any) {
    console.error('[SMS API] Route error:', error)
    return NextResponse.json({ error: error.message || 'Failed to dispatch SMS' }, { status: 500 })
  }
}
