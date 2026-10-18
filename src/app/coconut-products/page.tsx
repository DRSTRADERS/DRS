import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop Coconut Products — Premium Cocopeat & Coconut Goods Online',
  description: 'Buy high-quality coconut products & cocopeat blocks online — 5kg, 10kg, 20kg, bulk 50kg. Sourced from Salem, Tamil Nadu. Pan-India delivery, UPI & COD available.',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function CoconutProductsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const where: any = { category: { in: ['coconut_products', 'cocopeat'] }, isActive: true }
  if (searchParams.subcategory) {
    const sub = searchParams.subcategory.toLowerCase()
    if (sub === 'cocopeat') {
      where.OR = [
        { subcategory: { contains: 'cocopeat' } },
        { subcategory: { in: ['5kg', '10kg', '20kg', 'bulk'] } },
        { title: { contains: 'cocopeat' } },
        { category: 'cocopeat' }
      ]
    } else if (sub === 'coconut_oil') {
      where.OR = [
        { subcategory: { contains: 'oil' } },
        { title: { contains: 'oil' } }
      ]
    } else if (sub === 'coir_scrubber') {
      where.OR = [
        { subcategory: { contains: 'scrubber' } },
        { subcategory: { contains: 'coir' } },
        { title: { contains: 'scrubber' } },
        { title: { contains: 'coir' } }
      ]
    } else {
      where.OR = [
        { subcategory: { contains: searchParams.subcategory } },
        { title: { contains: searchParams.subcategory } }
      ]
    }
  }

  let orderBy: any = { isBestseller: 'desc' }
  if (searchParams.sort === 'price_asc') orderBy = { price: 'asc' }
  if (searchParams.sort === 'price_desc') orderBy = { price: 'desc' }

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

  const [products, banner] = await Promise.all([
    prisma.product.findMany({ where, orderBy }),
    prisma.banner.findFirst({
      where: {
        isActive: true,
        OR: [
          { type: 'coconut_products' },
          { type: 'cocopeat' },
        ]
      },
      orderBy: { updatedAt: 'desc' },
    }),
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
    { label: 'All Products', value: '' },
    { label: 'Cocopeat', value: 'cocopeat' },
    { label: 'Coconut Oil', value: 'coconut_oil' },
    { label: 'Coconut Coir Scrubber', value: 'coir_scrubber' },
  ]

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen">
        {banner?.image ? (
          <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#14532D]">
            <img 
              src={banner.image} 
              alt={banner.title || 'Coconut Products'} 
              className="w-full h-full object-cover object-center block" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
              <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
                Sourced from Salem, Tamil Nadu · {parsed.length} products · Pan-India Delivery
              </p>
            </div>
          </div>
        ) : (
          <div className="relative h-40 sm:h-56 overflow-hidden">
            <div className="absolute inset-0 cocopeat-gradient opacity-90" />
            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white mb-2">Coconut Products</h1>
              <p className="text-white/80 text-sm sm:text-base">Sourced from Salem, Tamil Nadu · {parsed.length} products · Pan-India Delivery</p>
            </div>
          </div>
        )}
        <div className="relative z-40 bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => (
                <a key={f.value} href={f.value ? `/coconut-products?subcategory=${f.value}` : '/coconut-products'}
                  className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    (searchParams.subcategory || '') === f.value ? 'bg-cocopeat-primary text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}>{f.label}</a>
              ))}
            </div>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ProductGrid products={parsed as any} theme="cocopeat" />
          <div className="mt-12 rounded-2xl overflow-hidden">
            <div className="cocopeat-gradient p-8 text-white text-center">
              <h3 className="font-display text-2xl font-bold mb-2">Need Bulk Coconut Products?</h3>
              <p className="text-white/90 mb-4">We supply cocopeat and coconut products in bulk for farms, nurseries, and businesses across India at competitive wholesale prices.</p>
              <a href="https://wa.me/916374966736?text=Hi%2C%20I%20need%20bulk%20coconut%20products%20quote" className="inline-flex items-center gap-2 px-6 py-3 bg-white text-green-700 font-semibold rounded-xl hover:bg-green-50 transition-colors">
                💬 WhatsApp for Bulk Quote
              </a>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
