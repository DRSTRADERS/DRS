import { NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const PUBLIC_KEYS = [
  'phone',
  'email',
  'instagram',
  'youtube',
  'gst_number',
  'shipping_standard_days',
  'shipping_express_days',
  'shipping_standard_fee',
  'shipping_express_fee',
  'shipping_free_above',
  'cod_enabled',
  'razorpay_mode',
  'whatsapp_owner_number',
]

function parseNumberSetting(val: string | undefined, fallback: number): number {
  if (val === undefined || val === null || val.trim() === '') return fallback
  const n = Number(val)
  return Number.isFinite(n) && n >= 0 ? n : fallback
}

export async function GET() {
  try {
    const rows = await prisma.siteSettings.findMany({
      where: { key: { in: PUBLIC_KEYS } },
    })
    const map = Object.fromEntries(rows.map((r) => [r.key, r.value]))

    const rawPhone = (map.phone || '6374966736').replace(/[^0-9+]/g, '') || '6374966736'
    const phoneDigits = rawPhone.replace(/[^0-9]/g, '')
    const whatsappDigits =
      (map.whatsapp_owner_number || '').replace(/[^0-9]/g, '') ||
      (phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits || '916374966736')

    const settings = {
      phone: rawPhone,
      whatsappNumber: whatsappDigits,
      email: map.email?.trim() || 'drstraders07@gmail.com',
      instagram: map.instagram?.trim() || '@drs_traders',
      youtube: map.youtube?.trim() || 'https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg',
      gstNumber: map.gst_number?.trim() || '33HVZPM3036F1Z7',
      shippingStandardDays: map.shipping_standard_days?.trim() || '5-7',
      shippingExpressDays: map.shipping_express_days?.trim() || '2-3',
      shippingStandardFee: parseNumberSetting(map.shipping_standard_fee, 79),
      shippingExpressFee: parseNumberSetting(map.shipping_express_fee, 149),
      shippingFreeAbove: parseNumberSetting(map.shipping_free_above, 999),
      codEnabled: map.cod_enabled !== 'false',
      razorpayMode: map.razorpay_mode === 'live' ? 'live' : 'test',
    }

    return NextResponse.json(
      { settings },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error) {
    console.error('[Public Settings GET Error]:', error)
    return NextResponse.json(
      {
        settings: {
          phone: '6374966736',
          whatsappNumber: '916374966736',
          email: 'drstraders07@gmail.com',
          instagram: '@drs_traders',
          youtube: 'https://www.youtube.com/channel/UChvSGREGzy5vEmlvnyPoWmg',
          gstNumber: '33HVZPM3036F1Z7',
          shippingStandardDays: '5-7',
          shippingExpressDays: '2-3',
          shippingStandardFee: 79,
          shippingExpressFee: 149,
          shippingFreeAbove: 999,
          codEnabled: true,
          razorpayMode: 'test',
        },
      },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } finally {
    await releaseIdlePrisma()
  }
}
