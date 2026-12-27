import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { revalidatePath } from 'next/cache'
import { verifyAdmin } from '@/lib/adminAuth'
import { parseJSON, slugify } from '@/lib/utils'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function requireAdmin(req: NextRequest): Promise<boolean> {
  return verifyAdmin(req, 'products')
}

function triggerRevalidation(slug?: string) {
  try {
    revalidatePath('/', 'layout')
    revalidatePath('/')
    revalidatePath('/sarees')
    revalidatePath('/admin/products')
    if (slug) revalidatePath(`/products/${slug}`)
  } catch (e) {
    console.warn('Revalidation warning:', e)
  }
}

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const rawId = params?.id
    if (!rawId) {
      return NextResponse.json({ error: 'Product identifier is required' }, { status: 400 })
    }
    const target = decodeURIComponent(rawId).trim()
    const product = await prisma.product.findFirst({
      where: {
        OR: [
          { id: target },
          { slug: target },
        ],
      },
    })
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    const isAdmin = await requireAdmin(req)
    if (!isAdmin && !product.isActive) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }
    const sanitized = {
      ...product,
      images: JSON.stringify(sanitizeProductImages(product.id, product.images, product.updatedAt)),
      variants: JSON.stringify(sanitizeProductVariants(product.id, product.variants, product.updatedAt)),
    }
    const safeProduct = isAdmin ? sanitized : (({ cost: _cost, ...rest }) => rest)(sanitized)
    return NextResponse.json(
      { product: safeProduct },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (error: any) {
    console.error('Error fetching product:', error)
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    if (!await requireAdmin(req)) {
      return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
    }

    const rawId = params?.id
    if (!rawId) {
      return NextResponse.json({ error: 'Product identifier is required' }, { status: 400 })
    }
    const target = decodeURIComponent(rawId).trim()

    const existing = await prisma.product.findFirst({
      where: {
        OR: [
          { id: target },
          { slug: target },
        ],
      },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body' }, { status: 400 })
    }
  const {
    id: _ignoredId,
    createdAt: _ignoredCreatedAt,
    updatedAt: _ignoredUpdatedAt,
    reviews: _ignoredReviews,
    orderItems: _ignoredOrderItems,
    images,
    variants,
    tags,
    specs,
    appendImagesBatch,
    ...rest
  } = body

    // Support chunked image appending so large multi-photo galleries never exceed Vercel's 4.5MB limit
    if (appendImagesBatch && typeof appendImagesBatch === 'object') {
      const batchUpdate: any = {}
      if (Array.isArray(appendImagesBatch.productImages) && appendImagesBatch.productImages.length > 0) {
        const baseImages = appendImagesBatch.replaceImages
          ? (Array.isArray(appendImagesBatch.initialImages) ? appendImagesBatch.initialImages.filter((u: any) => typeof u === 'string' && u.length > 0) : [])
          : parseJSON<string[]>(existing.images, []).filter(Boolean)
        batchUpdate.images = JSON.stringify([
          ...baseImages,
          ...appendImagesBatch.productImages.filter((u: any) => typeof u === 'string' && u.length > 0),
        ])
      }
      if (Array.isArray(appendImagesBatch.variantImages) && appendImagesBatch.variantImages.length > 0) {
        const currentVariants = parseJSON<any[]>(existing.variants, [])
        for (const item of appendImagesBatch.variantImages) {
          if (
            typeof item?.variantIndex === 'number' &&
            currentVariants[item.variantIndex] &&
            Array.isArray(item.images)
          ) {
            const targetVar = currentVariants[item.variantIndex]
            const existingVarImgs = item.replaceImages
              ? (Array.isArray(item.initialImages) ? item.initialImages.filter((u: any) => typeof u === 'string' && u.length > 0) : [])
              : (Array.isArray(targetVar.images)
                  ? targetVar.images
                  : targetVar.image
                  ? [targetVar.image]
                  : []
                ).filter(Boolean)
            targetVar.images = [
              ...existingVarImgs,
              ...item.images.filter((u: any) => typeof u === 'string' && u.length > 0),
            ]
            delete targetVar.image
          }
        }
        batchUpdate.variants = JSON.stringify(currentVariants)
      }
      if (typeof appendImagesBatch.isActive === 'boolean') {
        batchUpdate.isActive = appendImagesBatch.isActive
      }

      const product = await prisma.product.update({ where: { id: existing.id }, data: batchUpdate })
      triggerRevalidation(product.slug)
      return NextResponse.json({ product })
    }

    const updateData: any = {}

    // Only assign allowed fields from rest
    if (rest.title !== undefined) updateData.title = rest.title
    if (rest.description !== undefined) updateData.description = rest.description
    if (rest.category !== undefined) {
      let cat = (rest.category || 'clothes').toString().trim().toLowerCase()
      if (cat === 'saree') cat = 'clothes'
      if (cat === 'cocopeat') cat = 'coconut_products'
      updateData.category = cat
    }
    if (rest.subcategory !== undefined) {
      updateData.subcategory = (rest.subcategory || '').toString().trim() || null
    }
    if (rest.careUsage !== undefined) updateData.careUsage = rest.careUsage
    if (rest.seoTitle !== undefined) updateData.seoTitle = rest.seoTitle
    if (rest.seoDesc !== undefined) updateData.seoDesc = rest.seoDesc
    if (rest.isBestseller !== undefined) updateData.isBestseller = Boolean(rest.isBestseller)
    if (rest.isFeatured !== undefined) updateData.isFeatured = Boolean(rest.isFeatured)
    if (rest.isActive !== undefined) updateData.isActive = Boolean(rest.isActive)

    // Numbers & optional fields (reject negative/NaN values)
    if (rest.price !== undefined) {
      const parsedPrice = Number(rest.price)
      if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
        return NextResponse.json({ error: 'Invalid price value' }, { status: 400 })
      }
      updateData.price = parsedPrice
    }
    if (rest.stock !== undefined) {
      const parsedStock = parseInt(String(rest.stock), 10)
      if (!Number.isFinite(parsedStock) || parsedStock < 0) {
        return NextResponse.json({ error: 'Invalid stock quantity' }, { status: 400 })
      }
      updateData.stock = parsedStock
    }
    if (rest.mrp !== undefined) {
      updateData.mrp = rest.mrp !== null && rest.mrp !== '' ? Math.max(0, parseFloat(rest.mrp) || 0) : null
    }
    if (rest.cost !== undefined) {
      updateData.cost = rest.cost !== null && rest.cost !== '' ? Math.max(0, parseFloat(rest.cost) || 0) : null
    }

    // SKU: handle empty string properly (must be null if empty to not violate unique constraint)
    if (rest.sku !== undefined) {
      const trimmedSku = typeof rest.sku === 'string' ? rest.sku.trim() : null
      updateData.sku = trimmedSku ? trimmedSku : null
    }

    // Check if slug is being updated, sanitize it, and handle duplicates
    if (typeof rest.slug === 'string' && rest.slug.trim()) {
      const normalizedSlug = slugify(rest.slug)
      if (normalizedSlug) {
        let slug = normalizedSlug
        let counter = 1
        while (true) {
          const foundWithSlug = await prisma.product.findUnique({ where: { slug } })
          if (!foundWithSlug || foundWithSlug.id === existing.id) break
          slug = `${normalizedSlug}-${counter}`
          counter++
        }
        updateData.slug = slug
      }
    }

    if (images !== undefined) {
      updateData.images = typeof images === 'string' ? images : JSON.stringify(images)
    }
    if (variants !== undefined) {
      const parsedNewVariants = typeof variants === 'string' ? parseJSON<any[]>(variants, []) : (Array.isArray(variants) ? variants : [])
      if (rest.preserveQueuedVariantImages && Array.isArray(parsedNewVariants)) {
        const existingVariants = parseJSON<any[]>(existing.variants, [])
        const mergedVariants = parsedNewVariants.map((nv, idx) => {
          const hasImgs = (Array.isArray(nv.images) && nv.images.length > 0) || Boolean(nv.image)
          if (!hasImgs && existingVariants[idx]) {
            const oldImgs = Array.isArray(existingVariants[idx].images)
              ? existingVariants[idx].images
              : existingVariants[idx].image
              ? [existingVariants[idx].image]
              : []
            return { ...nv, images: oldImgs }
          }
          return nv
        })
        updateData.variants = JSON.stringify(mergedVariants)
      } else {
        updateData.variants = typeof variants === 'string' ? variants : JSON.stringify(variants)
      }
    }
    if (tags !== undefined) {
      updateData.tags = typeof tags === 'string' ? tags : JSON.stringify(tags)
    }
    if (specs !== undefined) {
      updateData.specs = typeof specs === 'string' ? specs : JSON.stringify(specs)
    }

    const product = await prisma.product.update({ where: { id: existing.id }, data: updateData })
    triggerRevalidation(product.slug)
    return NextResponse.json({ product })
  } catch (error: any) {
    console.error('Error updating product:', error)
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A product with this SKU or slug already exists. Please use a unique SKU.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: error?.message || 'Failed to update product' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  if (!await requireAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  const rawId = params?.id
  if (!rawId) {
    return NextResponse.json({ error: 'Product ID or slug is required' }, { status: 400 })
  }
  const target = decodeURIComponent(rawId).trim()
  let resolvedProductId: string | null = null

  try {
    // 1. Check if product exists (by id or slug)
    const existing = await prisma.product.findFirst({
      where: {
        OR: [
          { id: target },
          { slug: target },
        ],
      },
    })
    if (!existing) {
      triggerRevalidation()
      return NextResponse.json({ success: true, message: 'Product already deleted' })
    }

    resolvedProductId = existing.id
    const productId = existing.id

    // 2. Unlink any order items referencing this product so customer order history is preserved
    try {
      await prisma.orderItem.updateMany({
        where: { productId },
        data: { productId: null },
      })
    } catch (orderItemErr) {
      try {
        await prisma.$executeRawUnsafe(`UPDATE "order_items" SET "productId" = NULL WHERE "productId" = $1`, productId)
      } catch {}
    }

    // 3. Delete associated reviews to prevent foreign key constraint failures
    try {
      await prisma.review.deleteMany({ where: { productId } })
    } catch (reviewErr) {
      try {
        await prisma.$executeRawUnsafe(`DELETE FROM "reviews" WHERE "productId" = $1`, productId)
      } catch {}
    }

    // 4. Hard delete the product (Prisma with fallback to raw SQL)
    try {
      await prisma.product.delete({ where: { id: productId } })
    } catch (delErr: any) {
      console.warn('Prisma delete failed, executing direct SQL delete:', delErr)
      await prisma.$executeRawUnsafe(`DELETE FROM "products" WHERE "id" = $1`, productId)
    }

    triggerRevalidation(existing.slug)
    return NextResponse.json({ success: true, message: 'Product deleted successfully' })
  } catch (err: any) {
    console.error('Error deleting product:', err)

    // P2025: Record to delete does not exist (already deleted)
    if (err.code === 'P2025') {
      triggerRevalidation()
      return NextResponse.json({ success: true, message: 'Product already deleted' })
    }

    // Ultimate fallback if delete is completely blocked: mark inactive
    if (resolvedProductId) {
      try {
        const updated = await prisma.product.update({ where: { id: resolvedProductId }, data: { isActive: false } })
        triggerRevalidation(updated.slug)
        return NextResponse.json({ 
          success: true, 
          message: 'Product deactivated and hidden from store.' 
        })
      } catch (softErr: any) {}
    }

    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
