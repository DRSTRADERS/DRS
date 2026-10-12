import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { sendWhatsAppText } from '@/lib/whatsapp'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { to, body: messageBody, orderId, template } = await req.json()

  const result = await sendWhatsAppText({ to, body: messageBody })

  if (orderId) {
    await prisma.whatsAppLog.create({
      data: {
        orderId,
        type: 'manual',
        template: template || 'manual',
        phone: to,
        status: result.success ? 'sent' : 'failed',
        error: result.error,
      },
    })
  }

  return NextResponse.json(result)
}
