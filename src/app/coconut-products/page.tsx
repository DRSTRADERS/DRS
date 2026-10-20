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
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
      { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
    ]
  }

  const sub = (searchParams.subcategory || '').toLowerCase().trim()
  let where: any = { ...baseCategoryWhere }
  
  if (sub) {
    if (sub.includes('brick') || sub === 'cocopeat-bricks') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'brick', mode: 'insensitive' } },
              { subcategory: { in: ['5kg', '10kg', '20kg', 'bulk', 'cocopeat-bricks', 'Cocopeat Bricks'] } },
              { title: { contains: 'brick', mode: 'insensitive' } },
              { title: { contains: 'block', mode: 'insensitive' } },
              { title: { contains: '5kg', mode: 'insensitive' } },
              { title: { contains: '10kg', mode: 'insensitive' } },
              { title: { contains: '20kg', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub.includes('powder') || sub === 'cocopeat-powder') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'powder', mode: 'insensitive' } },
              { title: { contains: 'powder', mode: 'insensitive' } },
              { title: { contains: 'cocopeat', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub === 'coconut' || sub === 'raw-coconut') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { equals: 'coconut', mode: 'insensitive' } },
              { title: { contains: 'fresh coconut', mode: 'insensitive' } },
              { title: { contains: 'raw coconut', mode: 'insensitive' } },
              { title: { contains: 'pooja coconut', mode: 'insensitive' } },
              { title: { equals: 'coconut', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub.includes('oil') || sub === 'coconut-oil') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'oil', mode: 'insensitive' } },
              { title: { contains: 'oil', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub.includes('scrub') || sub === 'coconut-scrubber') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'scrubber', mode: 'insensitive' } },
              { subcategory: { contains: 'coir', mode: 'insensitive' } },
              { subcategory: { contains: 'scrub', mode: 'insensitive' } },
              { title: { contains: 'scrubber', mode: 'insensitive' } },
              { title: { contains: 'coir', mode: 'insensitive' } },
              { title: { contains: 'scrub', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: sub, mode: 'insensitive' } },
              { title: { contains: sub, mode: 'insensitive' } },
            ]
          }
        ]
      }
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
      ...(where.AND || [baseCategoryWhere]),
      {
        OR: [
          { title: { contains: searchQuery, mode: 'insensitive' } },
          { description: { contains: searchQuery, mode: 'insensitive' } },
          { subcategory: { contains: searchQuery, mode: 'insensitive' } },
          { tags: { contains: searchQuery, mode: 'insensitive' } },
        ],
      },
    ]
  }

  let [products, banner] = await Promise.all([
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

  // Fallback in-memory filter: guarantees zero lost products across PostgreSQL naming variations
  if (sub && products.length === 0) {
    const allCoconuts = await prisma.product.findMany({ where: baseCategoryWhere, orderBy })
    products = allCoconuts.filter(p => {
      const s = (p.subcategory || '').toLowerCase()
      const t = (p.title || '').toLowerCase()

      if (sub.includes('brick') || sub === 'cocopeat-bricks') {
        return (
          s.includes('brick') ||
          ['5kg', '10kg', '20kg', 'bulk', 'cocopeat-bricks'].includes(s) ||
          t.includes('brick') ||
          t.includes('block') ||
          t.includes('5 kg') ||
          t.includes('5kg') ||
          t.includes('10 kg') ||
          t.includes('10kg') ||
          t.includes('20 kg') ||
          t.includes('20kg')
        )
      }
      if (sub.includes('powder') || sub === 'cocopeat-powder') {
        return (
          s.includes('powder') ||
          t.includes('powder') ||
          (t.includes('cocopeat') &&
            !t.includes('brick') &&
            !t.includes('block') &&
            !s.includes('brick') &&
            !['5kg', '10kg', '20kg', 'bulk'].includes(s))
        )
      }
      if (sub === 'coconut' || sub === 'raw-coconut') {
        const isOil = s.includes('oil') || t.includes('oil')
        const isPeat = s.includes('peat') || t.includes('peat') || s.includes('brick') || s.includes('powder')
        const isScrubber = s.includes('scrub') || s.includes('coir') || t.includes('scrub') || t.includes('coir')
        if (isOil || isPeat || isScrubber) return false
        return s.includes('coconut') || t.includes('coconut')
      }
      if (sub.includes('oil') || sub === 'coconut-oil') {
        return s.includes('oil') || t.includes('oil')
      }
      if (sub.includes('scrub') || sub === 'coconut-scrubber') {
        return s.includes('scrubber') || s.includes('coir') || s.includes('scrub') || t.includes('scrubber') || t.includes('coir') || t.includes('scrub')
      }
      return s.includes(sub) || t.includes(sub)
    })
  }

  const expandVariants = (items: any[]) => {
    const expanded = []
    for (const p of items) {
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

  const activeSub = (searchParams.subcategory || '').toLowerCase().trim()

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen">
        {banner?.image ? (
          <div className="relative w-full h-[240px] xs:h-[300px] sm:h-[380px] md:h-[440px] lg:h-[480px] overflow-hidden bg-[#0a2618]">
            <img 
              src={banner.image} 
              alt={banner.title || 'Coconut Products'} 
              className="w-full h-full object-cover object-center block transform scale-105 transition-transform duration-1000" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20 pointer-events-none" />
            <div className="absolute inset-0 flex flex-col justify-end items-center text-center p-6 sm:p-10 z-10">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-emerald-300 bg-black/60 px-3.5 py-1 rounded-full border border-emerald-400/30 backdrop-blur-md mb-2 sm:mb-3 shadow-md">
                100% Farm Fresh & Organic
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-md mb-2">
                Coconut Products
              </h1>
              <p className="text-stone-200 text-xs sm:text-sm max-w-md hidden xs:block mb-3 leading-relaxed">
                Cocopeat blocks, loose powder, cold-pressed oils & natural eco-friendly coir scrubbers.
              </p>
              <p className="text-white text-[10px] sm:text-xs font-medium bg-black/60 px-4 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
                Sourced from Salem, Tamil Nadu · {parsed.length} Products · Pan-India Delivery
              </p>
            </div>
          </div>
        ) : (
          <div className="relative h-[240px] xs:h-[300px] sm:h-[380px] md:h-[440px] lg:h-[480px] overflow-hidden bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900">
            <div className="relative z-10 h-full flex flex-col items-center justify-end text-center p-6 sm:p-10 pb-8 sm:pb-12">
              <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-2 sm:mb-3">
                100% Farm Fresh & Organic
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-extrabold text-white mb-2">
                Coconut Products
              </h1>
              <p className="text-white/80 text-xs sm:text-sm max-w-xl">
                Cocopeat Bricks, Cocopeat Powder, Fresh Coconuts, Pure Cold-Pressed Oil & Eco Coir Scrubbers
              </p>
            </div>
          </div>
        )}

        {/* Filter Navigation Bar (Horizontal Swipeable Pills) */}
        <div className="sticky top-[64px] sm:top-[69px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => {
                const isSelected = activeSub === f.value.toLowerCase()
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
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
          <ProductGrid products={parsed as any} theme="cocopeat" />

          {/* Wholesale Bulk Order Banner */}
          <div className="mt-12 sm:mt-14 rounded-3xl overflow-hidden shadow-xl border border-emerald-900/30">
            <div className="bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900 p-6 sm:p-10 text-white text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-3 inline-block">
                Direct Mill Supply
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-3">
                Need Bulk Cocopeat or Coconut Products?
              </h3>
              <p className="text-white/85 text-xs sm:text-sm max-w-xl mx-auto mb-6">
                We supply container and truckload quantities of cocopeat blocks, loose powder, cold-pressed oil, and scrubbers for commercial farms, nurseries, export, and retail across India.
              </p>
              <a 
                href="https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20I%20am%20interested%20in%20a%20bulk%20quote%20for%20Coconut%20Products." 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs uppercase tracking-wider rounded-full shadow-lg hover:shadow-xl transition-all"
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
