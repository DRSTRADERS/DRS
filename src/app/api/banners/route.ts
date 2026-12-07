import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET() {
  try {
    const banners = await prisma.banner.findMany({
      orderBy: { order: 'asc' }
    })
    return NextResponse.json(
      { banners },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error) {
    console.error('Error fetching banners:', error)
    return NextResponse.json({ error: 'Failed to fetch banners' }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    if (!await verifyAdmin(req)) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const data = await req.json()
    const banner = await prisma.banner.create({
      data: {
        type: data.type || 'hero',
        title: data.title || '',
        subtitle: data.subtitle || '',
        image: data.image || '',
        link: data.link || '',
        ctaText: data.ctaText || '',
        order: data.order || 0,
        isActive: data.isActive !== undefined ? data.isActive : true,
      }
    })
    try {
      revalidatePath('/')
      revalidatePath('/sarees')
      revalidatePath('/admin/banners')
    } catch {}
    return NextResponse.json({ banner })
  } catch (error) {
    console.error('Error creating banner:', error)
    return NextResponse.json({ error: 'Failed to create banner' }, { status: 500 })
  }
}
