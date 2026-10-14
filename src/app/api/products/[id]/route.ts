import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getToken } from 'next-auth/jwt'
import { revalidatePath } from 'next/cache'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

async function requireAdmin(req: NextRequest): Promise<boolean> {
  const adminEmails = ['admin@drstraders.com', 'rameshganesan338@gmail.com']
  if (process.env.ADMIN_EMAIL) adminEmails.push(process.env.ADMIN_EMAIL.toLowerCase())

  const tokensToCheck = []

  try {
    const t = await getToken({ req, secret: authSecret })
    if (t) tokensToCheck.push(t)
  } catch {}

  try {
    const t = await getToken({ req, secret: authSecret, cookieName: '__Secure-next-auth.session-token' })
    if (t) tokensToCheck.push(t)
  } catch {}

  try {
    const t = await getToken({ req, secret: authSecret, cookieName: 'next-auth.session-token' })
    if (t) tokensToCheck.push(t)
  } catch {}

  for (const token of tokensToCheck) {
    if (token.role === 'admin') return true
    if (token.email && adminEmails.includes((token.email as string).toLowerCase())) return true
  }

  // Also check database for token email
  for (const token of tokensToCheck) {
    if (token.email) {
      try {
        const u = await prisma.user.findUnique({ where: { email: token.email as string } })
        if (u?.role === 'admin') return true
      } catch {}
    }
  }

  return false
}

function triggerRevalidation(slug?: string) {
  try {
    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/clothes')
    revalidatePath('/coconut-products')
    revalidatePath('/sarees')
    revalidatePath('/cocopeat')
    revalidatePath('/admin/products')
    if (slug) revalidatePath(`/products/${slug}`)
  } catch (e) {
    console.warn('Revalidation warning:', e)
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const product = await prisma.product.findUnique({ where: { id: params.id } })
  if (!product) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json({ product })
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin(req)) {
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
    triggerRevalidation(product.slug)
    return NextResponse.json({ product })
  } catch (error: any) {
    console.error('Error updating product:', error)
    return NextResponse.json({ error: error.message || 'Failed to update' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const { id } = params
  if (!id) {
    return NextResponse.json({ error: 'Product ID is required' }, { status: 400 })
  }

  try {
    // 1. Check if product exists
    const existing = await prisma.product.findUnique({ where: { id } })
    if (!existing) {
      triggerRevalidation()
      return NextResponse.json({ success: true, message: 'Product already deleted' })
    }

    // 2. Unlink any order items referencing this product so customer order history is preserved
    try {
      await prisma.orderItem.updateMany({
        where: { productId: id },
        data: { productId: null },
      })
    } catch (orderItemErr) {
      console.warn('Could not unlink order items:', orderItemErr)
    }

    // 3. Delete associated reviews to prevent foreign key constraint failures
    try {
      await prisma.review.deleteMany({ where: { productId: id } })
    } catch (reviewErr) {
      console.warn('Could not delete reviews:', reviewErr)
    }

    // 4. Hard delete the product
    await prisma.product.delete({ where: { id } })
    triggerRevalidation(existing.slug)
    return NextResponse.json({ success: true, message: 'Product deleted successfully' })
  } catch (err: any) {
    console.error('Error deleting product:', err)

    // P2025: Record to delete does not exist (already deleted or deleted concurrently)
    if (err.code === 'P2025') {
      triggerRevalidation()
      return NextResponse.json({ success: true, message: 'Product already deleted' })
    }

    // If foreign key constraint still somehow triggers, soft-delete as fallback
    if (err.code === 'P2003' || err.code === 'P2014') {
      try {
        const updated = await prisma.product.update({ where: { id }, data: { isActive: false } })
        triggerRevalidation(updated.slug)
        return NextResponse.json({ 
          success: true, 
          message: 'Product has active orders and has been deactivated instead.' 
        })
      } catch (softErr: any) {
        return NextResponse.json({ error: softErr.message || 'Failed to deactivate product' }, { status: 500 })
      }
    }

    return NextResponse.json({ error: err.message || 'Failed to delete product' }, { status: 500 })
  }
}
