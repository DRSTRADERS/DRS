import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendSms, isSmsConfigured, getSmsProvider } from '@/lib/sms'
import { isOwnerEmail } from '@/lib/adminAuth'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    const isAdmin = session && ((session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email))
    if (!isAdmin) {
      return NextResponse.json({ error: 'Unauthorized: Admin authentication required' }, { status: 401 })
    }

    const { phone } = await req.json().catch(() => ({}))
    const targetPhone = phone || process.env.OWNER_WHATSAPP || '916374966736'

    const testMessage = `[DRS TRADERS] Test SMS ping from your store gateway at ${new Date().toLocaleTimeString('en-IN')}. Everything is working perfectly!`

    const result = await sendSms({ phone: targetPhone, message: testMessage })

    return NextResponse.json({
      ...result,
      targetPhone,
      configured: isSmsConfigured(),
      provider: getSmsProvider(),
    })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'SMS test failed' }, { status: 500 })
  }
}
