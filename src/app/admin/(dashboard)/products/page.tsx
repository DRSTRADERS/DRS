import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import AdminProductsClient from '@/components/admin/AdminProductsClient'
import { sanitizeProductImages } from '@/lib/sanitizeImages'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminProductsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const category = searchParams.category
  const where: any = {}
  
  if (category === 'clothes' || category === 'saree' || !category) {
    where.category = { in: ['clothes', 'saree'] }
  } else if (category === 'coconut_products' || category === 'cocopeat') {
    where.category = { in: ['coconut_products', 'cocopeat'] }
  } else {
    where.category = category
  }

  const [products, totalCount, activeCount, lowStockCount] = await (async () => {
    try {
      return await Promise.all([
        prisma.product.findMany({
          where,
          orderBy: { createdAt: 'desc' },
        }),
        prisma.product.count({ where }),
        prisma.product.count({ where: { ...where, isActive: true } }),
        prisma.product.count({ where: { ...where, stock: { lte: 5 }, isActive: true } }),
      ])
    } finally {
      await releaseIdlePrisma()
    }
  })()

  const serializedProducts = products.map((p) => ({
    id: p.id,
    title: p.title,
    slug: p.slug,
    category: p.category,
    subcategory: p.subcategory,
    price: p.price,
    mrp: p.mrp,
    sku: p.sku,
    stock: p.stock,
    isActive: p.isActive,
    isBestseller: p.isBestseller,
    isFeatured: p.isFeatured,
    images: JSON.stringify(sanitizeProductImages(p.id, p.images, p.updatedAt)),
    createdAt: p.createdAt.toISOString(),
  }))

  return (
    <AdminProductsClient
      initialProducts={serializedProducts}
      totalCount={totalCount}
      activeCount={activeCount}
      lowStockCount={lowStockCount}
      initialCategory={category || ''}
    />
  )
}
