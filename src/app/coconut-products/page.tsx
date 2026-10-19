import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop Coconut Products — Cocopeat Bricks, Powder, Coconut, Oil & Scrubbers',
  description: 'Buy 100% natural, farm-sourced coconut products from Salem, Tamil Nadu: Cocopeat Bricks, Cocopeat Powder, Fresh Coconuts, Pure Cold-Pressed Coconut Oil & Eco Scrubbers. Pan-India delivery.',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function CoconutProductsPage({ searchParams }: { searchParams: Record<string, string> }) {
  const where: any = {
    OR: [
      { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat'] } },
      { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
    ],
    isActive: true
  }
  
  if (searchParams.subcategory) {
    const sub = searchParams.subcategory.toLowerCase()
    
    if (sub.includes('brick') || sub === 'cocopeat-bricks') {
      where.OR = [
        { subcategory: { contains: 'brick' } },
        { subcategory: { in: ['5kg', '10kg', '20kg', 'bulk', 'cocopeat-bricks'] } },
        { title: { contains: 'brick' } },
        { title: { contains: 'block' } },
      ]
    } else if (sub.includes('powder') || sub === 'cocopeat-powder') {
      where.OR = [
        { subcategory: { contains: 'powder' } },
        { title: { contains: 'powder' } },
      ]
    } else if (sub === 'coconut' || sub === 'raw-coconut') {
      where.OR = [
        { subcategory: { equals: 'coconut' } },
        { subcategory: { equals: 'Coconut' } },
        { title: { contains: 'fresh coconut' } },
        { title: { contains: 'raw coconut' } },
        { title: { contains: 'pooja coconut' } },
      ]
    } else if (sub.includes('oil') || sub === 'coconut-oil') {
      where.OR = [
        { subcategory: { contains: 'oil' } },
        { title: { contains: 'oil' } },
      ]
    } else if (sub.includes('scrub') || sub === 'coconut-scrubber') {
      where.OR = [
        { subcategory: { contains: 'scrubber' } },
        { subcategory: { contains: 'coir' } },
        { title: { contains: 'scrubber' } },
        { title: { contains: 'coir' } },
      ]
    } else {
      where.OR = [
        { subcategory: { contains: searchParams.subcategory } },
        { title: { contains: searchParams.subcategory } },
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
        ],
      },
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
        ],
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
    { label: 'All Coconut Products', value: '' },
    { label: 'Cocopeat Bricks', value: 'cocopeat-bricks' },
    { label: 'Cocopeat Powder', value: 'cocopeat-powder' },
    { label: 'Coconut', value: 'coconut' },
    { label: 'Coconut Oil', value: 'coconut-oil' },
    { label: 'Coconut Scrubber', value: 'coconut-scrubber' },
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
          <div className="relative h-44 sm:h-60 overflow-hidden bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900">
            <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
              <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-2">
                100% Farm Fresh & Organic
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
                Coconut Products
              </h1>
              <p className="text-white/80 text-xs sm:text-sm max-w-xl">
                Cocopeat Bricks, Cocopeat Powder, Fresh Coconuts, Pure Cold-Pressed Oil & Eco Coir Scrubbers
              </p>
            </div>
          </div>
        )}

        {/* Filter Navigation Bar */}
        <div className="sticky top-[69px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => {
                const isSelected = (searchParams.subcategory || '') === f.value
                return (
                  <a 
                    key={f.value} 
                    href={f.value ? `/coconut-products?subcategory=${f.value}` : '/coconut-products'}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isSelected 
                        ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/25 scale-[1.02]' 
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    <span>{f.label}</span>
                  </a>
                )
              })}
            </div>
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ProductGrid products={parsed as any} theme="cocopeat" />

          {/* Wholesale Bulk Order Banner */}
          <div className="mt-14 rounded-3xl overflow-hidden shadow-xl border border-emerald-900/30">
            <div className="bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900 p-8 sm:p-10 text-white text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-3 inline-block">
                Direct Mill Supply
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-3">
                Need Bulk Cocopeat or Coconut Products?
              </h3>
              <p className="text-white/85 text-sm max-w-xl mx-auto mb-6">
                We supply container and truckload quantities of cocopeat blocks, loose powder, cold-pressed oil, and scrubbers for commercial farms, nurseries, export, and retail across India.
              </p>
              <a 
                href="https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20I%20am%20interested%20in%20a%20bulk%20quote%20for%20Coconut%20Products." 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-8 py-3.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs uppercase tracking-wider rounded-full shadow-lg hover:shadow-xl transition-all"
              >
                <span>💬 WhatsApp for Wholesale Quote (+91 6374966736)</span>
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
