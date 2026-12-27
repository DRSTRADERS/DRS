import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'
import { normalizeClothesSubcategory, normalizeCoconutSubcategory, normalizeSareeCollection, matchesSareeCollection } from '@/lib/constants'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'

export const dynamic = 'force-dynamic'
export const revalidate = 0

async function requireAdmin(req: NextRequest): Promise<boolean> {
  return verifyAdmin(req, 'products')
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const subcategory = searchParams.get('subcategory')
    const featured = searchParams.get('featured')
    const bestseller = searchParams.get('bestseller')
    const active = searchParams.get('active')
    const limit = Math.min(100, Math.max(1, parseInt(searchParams.get('limit') || '100') || 100))
    const page = Math.max(1, parseInt(searchParams.get('page') || '1') || 1)

    const where: any = {}
    if (category) {
      let catLower = category.toLowerCase().trim()
      if (catLower === 'saree') catLower = 'clothes'
      if (catLower === 'cocopeat') catLower = 'coconut_products'
      if (catLower === 'clothes') {
        where.OR = [
          { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
          { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
        ]
      } else if (catLower === 'coconut_products' || catLower === 'coconut') {
        where.OR = [
          { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
          { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
        ]
      } else {
        where.OR = [
          { category: { equals: catLower, mode: 'insensitive' } },
          { category: { equals: category, mode: 'insensitive' } },
        ]
      }
    }

    if (subcategory) {
      const raw = subcategory.trim()
      const normClothes = normalizeClothesSubcategory(raw)
      const normCoco = normalizeCoconutSubcategory(raw)
      const withSpace = raw.replace(/-/g, ' ')
      const withHyphen = raw.replace(/\s+/g, '-')

      const subConditions: any[] = [
        { subcategory: { contains: raw, mode: 'insensitive' } },
        { subcategory: { contains: withSpace, mode: 'insensitive' } },
        { subcategory: { contains: withHyphen, mode: 'insensitive' } },
      ]

      if (normClothes === 'shirt') subConditions.push({ subcategory: { in: ['Shirt', 'shirt', 'SHIRT', 'shirts'] } })
      if (normClothes === 'saree') subConditions.push({ subcategory: { in: ['Saree', 'saree', 'SAREE', 'sarees', 'silk', 'cotton', 'pattu', 'designer', 'linen'] } })
      if (normClothes === 'pant') subConditions.push({ subcategory: { in: ['Pant', 'pant', 'PANT', 'pants', 'trouser', 'trousers', 'chino', 'chinos'] } })
      if (normClothes === 'vesti') subConditions.push({ subcategory: { in: ['Vesti', 'vesti', 'VESTI', 'vestis', 'veshti', 'veshtis', 'dhoti', 'dhotis'] } })

      if (normCoco === 'cocopeat-bricks') subConditions.push({ subcategory: { in: ['Cocopeat Bricks', 'cocopeat-bricks', '5kg', '10kg', '20kg', 'bulk', 'brick', 'block'] } })
      if (normCoco === 'cocopeat-powder') subConditions.push({ subcategory: { in: ['Cocopeat Powder', 'cocopeat-powder', 'powder', 'loose-cocopeat'] } })
      if (normCoco === 'coconut') subConditions.push({ subcategory: { in: ['Coconut', 'coconut', 'raw-coconut', 'fresh-coconut'] } })
      if (normCoco === 'coconut-oil') subConditions.push({ subcategory: { in: ['Coconut Oil', 'coconut-oil', 'oil'] } })
      if (normCoco === 'coconut-scrubber') subConditions.push({ subcategory: { in: ['Coconut Scrubber', 'coconut-scrubber', 'scrubber', 'coir'] } })

      if (where.OR) {
        where.AND = [
          { OR: where.OR },
          { OR: subConditions }
        ]
        delete where.OR
      } else {
        where.OR = subConditions
      }
    }
    if (featured === 'true') where.isFeatured = true
    if (bestseller === 'true') where.isBestseller = true

    const isAdmin = await requireAdmin(req)
    if (isAdmin && active === 'all') {
      // Admin explicitly requested all products (active + archived)
    } else if (isAdmin && active === 'false') {
      where.isActive = false
    } else {
      where.isActive = true
    }

    // Public storefront exclusively focuses on Sarees — never return coconut/cocopeat products publicly
    if (!isAdmin) {
      where.category = {
        notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'],
      }
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.product.count({ where }),
    ])

    const collectionParam = normalizeSareeCollection(searchParams.get('collection') || searchParams.get('subcategory') || '')
    let resultProducts = products

    if (!isAdmin && collectionParam) {
      if (resultProducts.length === 0) {
        const allActive = await prisma.product.findMany({
          where: {
            isActive: true,
            ...(featured === 'true' ? { isFeatured: true } : {}),
            ...(bestseller === 'true' ? { isBestseller: true } : {}),
            category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'] },
          },
          take: 100,
          orderBy: { createdAt: 'desc' },
        })
        resultProducts = allActive.filter((p) => matchesSareeCollection(p, collectionParam))
      } else {
        resultProducts = resultProducts.filter((p) => matchesSareeCollection(p, collectionParam))
      }
    }

    const sanitizedProducts = resultProducts.map((p) => ({
      ...p,
      images: JSON.stringify(sanitizeProductImages(p.id, p.images, p.updatedAt)),
      variants: JSON.stringify(sanitizeProductVariants(p.id, p.variants, p.updatedAt)),
    }))

    const safeProducts = isAdmin
      ? sanitizedProducts
      : sanitizedProducts.map(({ cost: _cost, ...rest }) => rest)

    return NextResponse.json(
      { products: safeProducts, total: !isAdmin && collectionParam ? safeProducts.length : total, page, limit },
      { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
    )
  } catch (err) {
    console.error('[Products GET Error]:', err)
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}

export async function POST(req: NextRequest) {
  if (!await requireAdmin(req)) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { images, variants, tags, specs } = body

    if (!body.title || typeof body.title !== 'string' || !body.title.trim()) {
      return NextResponse.json({ error: 'Product title is required' }, { status: 400 })
    }

    const { slugify } = await import('@/lib/utils')
    let baseSlug = slugify(body.slug || body.title)
    if (!baseSlug) baseSlug = `product-${Date.now()}`

    let slug = baseSlug
    let counter = 1
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }

    // Sanitize SKU: empty string MUST be converted to null so SQLite @unique allows it
    const cleanSku = (body.sku && typeof body.sku === 'string' && body.sku.trim().length > 0)
      ? body.sku.trim()
      : null

    // Normalize category
    let category = (body.category || 'clothes').toString().trim().toLowerCase()
    if (category === 'saree') category = 'clothes'
    if (category === 'cocopeat') category = 'coconut_products'

    const price = Number(body.price)
    if (!Number.isFinite(price) || price < 0) {
      return NextResponse.json({ error: 'Invalid price value' }, { status: 400 })
    }
    const mrp = (body.mrp !== undefined && body.mrp !== null && body.mrp !== '' && !isNaN(Number(body.mrp)))
      ? Math.max(0, parseFloat(body.mrp))
      : null
    const cost = (body.cost !== undefined && body.cost !== null && body.cost !== '' && !isNaN(Number(body.cost)))
      ? Math.max(0, parseFloat(body.cost))
      : null
    const stock = body.stock !== undefined && body.stock !== '' ? parseInt(String(body.stock), 10) : 0
    if (!Number.isFinite(stock) || stock < 0) {
      return NextResponse.json({ error: 'Invalid stock quantity' }, { status: 400 })
    }

    const product = await prisma.product.create({
      data: {
        title: body.title.trim(),
        slug,
        category,
        subcategory: (body.subcategory || '').trim() || null,
        description: (body.description || '').trim() || null,
        careUsage: (body.careUsage || '').trim() || null,
        price,
        mrp,
        cost,
        sku: cleanSku,
        stock,
        seoTitle: (body.seoTitle || '').trim() || null,
        seoDesc: (body.seoDesc || '').trim() || null,
        isActive: body.isActive !== false,
        isBestseller: Boolean(body.isBestseller),
        isFeatured: Boolean(body.isFeatured),
        images: JSON.stringify(Array.isArray(images) ? images.filter(Boolean) : []),
        variants: JSON.stringify(Array.isArray(variants) ? variants : []),
        tags: JSON.stringify(Array.isArray(tags) ? tags : []),
        specs: JSON.stringify(specs && typeof specs === 'object' ? specs : {}),
      },
    })

    try {
      const { revalidatePath } = await import('next/cache')
      revalidatePath('/', 'layout')
      revalidatePath('/')
      revalidatePath('/sarees')
      revalidatePath('/admin/products')
      revalidatePath(`/products/${product.slug}`)
    } catch (e) {
      console.warn('Revalidation warning:', e)
    }

    return NextResponse.json({ success: true, product }, { status: 201 })
  } catch (error: any) {
    console.error("Failed to create product:", error)
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A product with this SKU or slug already exists. Please use a unique SKU or leave SKU blank.' },
        { status: 409 }
      )
    }
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
