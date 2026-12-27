import { NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  return handleUpdate(req, params.id)
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  return handleUpdate(req, params.id)
}

async function handleUpdate(req: Request, id: string) {
  try {
    if (!await verifyAdmin(req, 'banners')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const data = await req.json().catch(() => null)
    if (!data || typeof data !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
    const banner = await prisma.banner.update({
      where: { id },
      data: {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle,
        image: data.image,
        link: data.link,
        ctaText: data.ctaText,
        order: data.order,
        isActive: data.isActive,
      }
    })
    try {
      revalidatePath('/')
      revalidatePath('/sarees')
    } catch {}
    return NextResponse.json({ banner })
  } catch (error) {
    console.error('Error updating banner:', error)
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    if (!await verifyAdmin(req, 'banners')) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const existing = await prisma.banner.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ success: true, message: 'Banner already deleted' })
    }

    await prisma.banner.delete({
      where: { id: params.id }
    })
    try {
      revalidatePath('/')
      revalidatePath('/sarees')
    } catch {}
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ success: true, message: 'Banner already deleted' })
    }
    console.error('Error deleting banner:', error)
    return NextResponse.json({ error: 'Failed to delete banner' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
