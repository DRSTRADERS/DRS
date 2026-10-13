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
  const { id: _ignoredId, createdAt: _ignoredCreatedAt, updatedAt: _ignoredUpdatedAt, reviews: _ignoredReviews, orderItems: _ignoredOrderItems, images, variants, tags, specs, ...rest } = body

  try {
    const updateData: any = {}

    // Only assign allowed fields from rest
    if (rest.title !== undefined) updateData.title = rest.title
    if (rest.description !== undefined) updateData.description = rest.description
    if (rest.category !== undefined) updateData.category = rest.category
    if (rest.subcategory !== undefined) updateData.subcategory = rest.subcategory
    if (rest.careUsage !== undefined) updateData.careUsage = rest.careUsage
    if (rest.seoTitle !== undefined) updateData.seoTitle = rest.seoTitle
    if (rest.seoDesc !== undefined) updateData.seoDesc = rest.seoDesc
    if (rest.isBestseller !== undefined) updateData.isBestseller = Boolean(rest.isBestseller)
    if (rest.isFeatured !== undefined) updateData.isFeatured = Boolean(rest.isFeatured)
    if (rest.isActive !== undefined) updateData.isActive = Boolean(rest.isActive)

    // Numbers & optional fields
    if (rest.price !== undefined) updateData.price = parseFloat(rest.price) || 0
    if (rest.stock !== undefined) updateData.stock = parseInt(rest.stock) || 0
    if (rest.mrp !== undefined) updateData.mrp = rest.mrp ? parseFloat(rest.mrp) : null
    if (rest.cost !== undefined) updateData.cost = rest.cost ? parseFloat(rest.cost) : null

    // SKU: handle empty string properly (must be null if empty to not violate unique constraint)
    if (rest.sku !== undefined) {
      const trimmedSku = typeof rest.sku === 'string' ? rest.sku.trim() : null
      updateData.sku = trimmedSku ? trimmedSku : null
    }

    // Check if slug is being updated and handle duplicates
    if (rest.slug) {
      let slug = rest.slug
      let counter = 1
      while (true) {
        const existing = await prisma.product.findUnique({ where: { slug } })
        if (!existing || existing.id === params.id) break
        slug = `${rest.slug}-${counter}`
        counter++
      }
      updateData.slug = slug
    }

    if (images !== undefined) {
      updateData.images = typeof images === 'string' ? images : JSON.stringify(images)
    }
    if (variants !== undefined) {
      updateData.variants = typeof variants === 'string' ? variants : JSON.stringify(variants)
    }
    if (tags !== undefined) {
      updateData.tags = typeof tags === 'string' ? tags : JSON.stringify(tags)
    }
    if (specs !== undefined) {
      updateData.specs = typeof specs === 'string' ? specs : JSON.stringify(specs)
    }

    const product = await prisma.product.update({ where: { id: params.id }, data: updateData })
    return NextResponse.json({ product })
  } catch (error: any) {
    console.error('Error updating product:', error)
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
