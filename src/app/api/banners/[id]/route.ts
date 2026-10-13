import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  return handleUpdate(req, params.id)
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  return handleUpdate(req, params.id)
}

async function handleUpdate(req: Request, id: string) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const data = await req.json()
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
    return NextResponse.json({ banner })
  } catch (error) {
    console.error('Error updating banner:', error)
    return NextResponse.json({ error: 'Failed to update banner' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  try {
    const session = await getServerSession(authOptions)
    if (!session || (session.user as any)?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const existing = await prisma.banner.findUnique({ where: { id: params.id } })
    if (!existing) {
      return NextResponse.json({ success: true, message: 'Banner already deleted' })
    }

    await prisma.banner.delete({
      where: { id: params.id }
    })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') {
      return NextResponse.json({ success: true, message: 'Banner already deleted' })
    }
    console.error('Error deleting banner:', error)
    return NextResponse.json({ error: error?.message || 'Failed to delete banner' }, { status: 500 })
  }
}
