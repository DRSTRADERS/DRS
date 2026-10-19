import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop Clothes — Sarees, Silk, Cotton & Designer Wear Online',
  description: 'Shop premium clothes and sarees online — Kanchipuram silk, Banarasi, cotton, designer wear & more. Pan-India shipping, COD & UPI available. Based in Salem, Tamil Nadu.',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ClothesPage({ searchParams }: { searchParams: Record<string, string> }) {
  const where: any = {
    OR: [
      { category: { in: ['clothes', 'saree', 'Clothes', 'Saree'] } },
      { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti'] } }
    ],
    isActive: true
  }
  if (searchParams.subcategory) {
    const sub = searchParams.subcategory.toLowerCase()
    if (sub === 'saree') {
      where.OR = [
        { subcategory: { contains: 'saree' } },
        { subcategory: { in: ['silk', 'SILK', 'designer', 'linen', 'cotton', 'pattu'] } },
        { title: { contains: 'saree' } },
        { category: 'saree' }
      ]
    } else if (sub === 'shirt') {
      where.OR = [
        { subcategory: { contains: 'shirt' } },
        { title: { contains: 'shirt' } }
      ]
    } else if (sub === 'pant') {
      where.OR = [
        { subcategory: { contains: 'pant' } },
        { title: { contains: 'pant' } }
      ]
    } else if (sub === 'vesti') {
      where.OR = [
        { subcategory: { contains: 'vesti' } },
        { subcategory: { contains: 'dhoti' } },
        { title: { contains: 'vesti' } },
        { title: { contains: 'dhoti' } }
      ]
    } else {
      where.OR = [
        { subcategory: { contains: searchParams.subcategory } },
        { title: { contains: searchParams.subcategory } }
      ]
    }
  }

  let orderBy: any = [{ createdAt: 'desc' }, { isBestseller: 'desc' }]
  if (searchParams.sort === 'price_asc') orderBy = { price: 'asc' }
  if (searchParams.sort === 'price_desc') orderBy = { price: 'desc' }
  if (searchParams.sort === 'newest') orderBy = { createdAt: 'desc' }
  if (searchParams.sort === 'rating') orderBy = { rating: 'desc' }

  if (searchParams.minPrice) where.price = { ...where.price, gte: parseFloat(searchParams.minPrice) }
  if (searchParams.maxPrice) where.price = { ...where.price, lte: parseFloat(searchParams.maxPrice) }

  const searchQuery = (searchParams.search || searchParams.q || '').trim()
  if (searchQuery) {
    where.AND = [
      {
        OR: [
          { title: { contains: searchQuery } },
          { description: { contains: searchQuery } },
          { subcategory: { contains: searchQuery } },
          { tags: { contains: searchQuery } },
        ]
      }
    ]
  }

  const [products, clothesBanner] = await Promise.all([
    prisma.product.findMany({ where, orderBy }),
    prisma.banner.findFirst({
      where: {
        isActive: true,
        OR: [
          { type: 'clothes' },
          { type: 'saree' },
          { type: 'category' }
        ]
      },
      orderBy: { updatedAt: 'desc' }
    })
  ])

  const expandVariants = (products: any[]) => {
    const expanded = []
    for (const p of products) {
      expanded.push({ ...p, variants: [] })
      if (p.variants && p.variants.length > 0) {
        for (const v of p.variants) {
          expanded.push({
            ...p,
            title: `${p.title} - ${v.label || v.color || v.packSize}`,
            price: v.price || p.price,
            mrp: v.mrp || p.mrp,
            stock: v.stock !== undefined ? v.stock : p.stock,
            images: v.images?.length > 0 ? v.images : (v.image ? [v.image] : p.images),
            slug: `${p.slug}?v=${encodeURIComponent(v.label || v.color || v.packSize || '')}`,
            variants: [],
          })
        }
      }
    }
    return expanded
  }

  const parsed = expandVariants(products.map(p => ({
    ...p,
    images: parseJSON<string[]>(p.images, []),
    specs: parseJSON(p.specs, {}),
    variants: parseJSON(p.variants, []),
    tags: parseJSON(p.tags, []),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  })))

  const filters = [
    { label: 'All Clothes', value: '' },
    { label: 'Shirt', value: 'shirt' },
    { label: 'Saree', value: 'saree' },
    { label: 'Pant', value: 'pant' },
    { label: 'Vesti', value: 'vesti' },
  ]

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen">
        <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#2a060b]">
          <img 
            src={clothesBanner?.image || '/saree-banner.jpg'} 
            alt={clothesBanner?.title || 'DRS Traders Clothes Collection'} 
            className="w-full h-full object-cover object-center block" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
            <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
              {parsed.length} Premium Clothes · Pan-India Shipping
            </p>
          </div>
        </div>
        <div className="relative z-40 bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => (
                <a key={f.value} href={f.value ? `/clothes?subcategory=${f.value}` : '/clothes'}
                  className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    (searchParams.subcategory || '') === f.value ? 'bg-saree-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>{f.label}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ProductGrid products={parsed as any} theme="saree" />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
