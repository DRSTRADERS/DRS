import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

async function requireAdmin(req: NextRequest): Promise<boolean> {
  return verifyAdmin(req)
}

export async function GET(req: NextRequest) {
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
    let catLower = category.toLowerCase()
    if (catLower === 'saree') catLower = 'clothes'
    if (catLower === 'cocopeat') catLower = 'coconut_products'
    where.OR = [
      { category: { equals: catLower, mode: 'insensitive' } },
      { category: { equals: category, mode: 'insensitive' } },
    ]
  }
  if (subcategory) {
    const raw = subcategory.trim()
    const withSpace = raw.replace(/-/g, ' ')
    const withHyphen = raw.replace(/\s+/g, '-')
    const subConditions = [
      { subcategory: { contains: raw, mode: 'insensitive' } },
      { subcategory: { contains: withSpace, mode: 'insensitive' } },
      { subcategory: { contains: withHyphen, mode: 'insensitive' } },
    ]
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
  if (active !== 'false') where.isActive = true

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      take: limit,
      skip: (page - 1) * limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.product.count({ where }),
  ])

  return NextResponse.json({ products, total, page, limit })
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

    const price = parseFloat(body.price) || 0
    const mrp = (body.mrp !== undefined && body.mrp !== null && body.mrp !== '' && !isNaN(Number(body.mrp)))
      ? parseFloat(body.mrp)
      : null
    const cost = (body.cost !== undefined && body.cost !== null && body.cost !== '' && !isNaN(Number(body.cost)))
      ? parseFloat(body.cost)
      : null
    const stock = !isNaN(parseInt(body.stock)) ? parseInt(body.stock) : 0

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
      revalidatePath('/clothes')
      revalidatePath('/coconut-products')
      revalidatePath('/sarees')
      revalidatePath('/cocopeat')
      revalidatePath('/admin/products')
      revalidatePath(`/products/${product.slug}`)
    } catch (e) {
      console.warn('Revalidation warning:', e)
    }

    return NextResponse.json({ success: true, product }, { status: 201 })
  } catch (error: any) {
    console.error("Failed to create product:", error)
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 })
  }
}
