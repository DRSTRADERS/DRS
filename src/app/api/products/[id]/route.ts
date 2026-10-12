import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ product })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const body = await req.json()
  const { images, variants, tags, specs, ...rest } = body

  try {
    const updateData: any = { ...rest }
    
    // Check if slug is being updated and handle duplicates
    if (updateData.slug) {
      let slug = updateData.slug
      let counter = 1
      while (true) {
        const existing = await prisma.product.findUnique({ where: { slug } })
        if (!existing || existing.id === params.id) break
        slug = `${updateData.slug}-${counter}`
        counter++
      }
      updateData.slug = slug
    }

    if (images !== undefined) updateData.images = JSON.stringify(images)
    if (variants !== undefined) updateData.variants = JSON.stringify(variants)
    if (tags !== undefined) updateData.tags = JSON.stringify(tags)
    if (specs !== undefined) updateData.specs = JSON.stringify(specs)

    const product = await prisma.product.update({ where: { id: params.id }, data: updateData })
    return NextResponse.json({ product })
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session || (session.user as any)?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    // Delete associated reviews first to prevent foreign key errors
    await prisma.review.deleteMany({ where: { productId: params.id } })
    
    // Attempt to completely hard delete the product
    await prisma.product.delete({ where: { id: params.id } })
    return NextResponse.json({ success: true })
  } catch (err: any) {
    // If Prisma throws a foreign key constraint error (e.g. it is attached to an OrderItem)
    if (err.code === 'P2003') {
      // Fallback: soft-delete so it disappears from the storefront
      await prisma.product.update({ where: { id: params.id }, data: { isActive: false } })
      return NextResponse.json({ 
        error: 'Cannot completely delete this product because customers have already placed orders for it. It has been marked as Inactive instead.' 
      }, { status: 400 })
    }
    return NextResponse.json({ error: 'Failed to delete product completely.' }, { status: 500 })
  }
}
