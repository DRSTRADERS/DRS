import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getToken } from 'next-auth/jwt'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

async function requireAdmin(req: NextRequest): Promise<boolean> {
  try {
    const token = await getToken({ req, secret: authSecret })
    if (token?.role === 'admin') return true
  } catch {}

  try {
    const token = await getToken({ req, secret: authSecret, cookieName: '__Secure-next-auth.session-token' })
    if (token?.role === 'admin') return true
  } catch {}

  try {
    const token = await getToken({ req, secret: authSecret, cookieName: 'next-auth.session-token' })
    if (token?.role === 'admin') return true
  } catch {}

  return false
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const category = searchParams.get('category')
  const subcategory = searchParams.get('subcategory')
  const featured = searchParams.get('featured')
  const bestseller = searchParams.get('bestseller')
  const active = searchParams.get('active')
  const limit = parseInt(searchParams.get('limit') || '100')
  const page = parseInt(searchParams.get('page') || '1')

  const where: any = {}
  if (category) where.category = category
  if (subcategory) where.subcategory = subcategory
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

  const body = await req.json()
  const { images, variants, tags, specs, ...rest } = body

  try {
    let slug = body.slug
    let counter = 1
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${body.slug}-${counter}`
      counter++
    }

    const product = await prisma.product.create({
      data: {
        ...rest,
        slug,
        images: JSON.stringify(images || []),
        variants: JSON.stringify(variants || []),
        tags: JSON.stringify(tags || []),
        specs: JSON.stringify(specs || {}),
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

    return NextResponse.json({ product }, { status: 201 })
  } catch (error: any) {
    console.error("Failed to create product:", error)
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 })
  }
}
