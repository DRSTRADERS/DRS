import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { normalizeCoconutSubcategory } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Buy Coconut Products & Cocopeat Online — Blocks, Powder, Pure Oil | DRS TRADERS',
  description: 'Order 100% natural, farm-sourced coconut products from Salem, Tamil Nadu: Premium low-EC Cocopeat 5kg blocks, growing powder, fresh coconuts, cold-pressed coconut oil & eco scrubbers. Pan-India wholesale & retail delivery.',
  keywords: [
    'cocopeat 5kg block online',
    'cocopeat powder for plants',
    'organic cocopeat tamil nadu',
    'cold pressed coconut oil salem',
    'biodegradable coconut coir scrubbers',
    'cocopeat wholesale suppliers india',
    'DRS TRADERS coconut products',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/coconut-products',
  },
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function CoconutProductsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
      { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
    ]
  }

  const subParam = searchParams.subcategory
  const activeSub = normalizeCoconutSubcategory(subParam)

  const andConditions: any[] = [
    { isActive: true },
    baseCategoryWhere,
  ]
  
  if (activeSub) {
    if (activeSub === 'cocopeat-bricks') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Cocopeat Bricks', 'cocopeat-bricks', 'brick', 'bricks', 'block', 'blocks', '5kg', '10kg', '20kg', 'bulk'] } },
          { subcategory: { contains: 'brick', mode: 'insensitive' } },
          { subcategory: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: 'brick', mode: 'insensitive' } },
          { title: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: '5kg', mode: 'insensitive' } },
          { title: { contains: '10kg', mode: 'insensitive' } },
          { title: { contains: '20kg', mode: 'insensitive' } },
          { 
            AND: [
              { title: { contains: 'cocopeat', mode: 'insensitive' } },
              { title: { not: { contains: 'powder', mode: 'insensitive' } } },
            ]
          },
        ],
        NOT: [
          { subcategory: { contains: 'powder', mode: 'insensitive' } },
          { subcategory: { contains: 'oil', mode: 'insensitive' } },
          { subcategory: { contains: 'scrub', mode: 'insensitive' } },
          { title: { contains: 'powder', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'cocopeat-powder') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Cocopeat Powder', 'cocopeat-powder', 'powder', 'loose-cocopeat'] } },
          { subcategory: { contains: 'powder', mode: 'insensitive' } },
          { title: { contains: 'powder', mode: 'insensitive' } },
          { tags: { contains: 'powder', mode: 'insensitive' } },
        ],
        NOT: [
          { subcategory: { contains: 'brick', mode: 'insensitive' } },
          { subcategory: { contains: 'block', mode: 'insensitive' } },
          { title: { contains: 'brick', mode: 'insensitive' } },
          { title: { contains: 'block', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'coconut') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Coconut', 'coconut', 'raw-coconut', 'fresh-coconut'] } },
          { subcategory: { equals: 'coconut', mode: 'insensitive' } },
          { title: { contains: 'fresh coconut', mode: 'insensitive' } },
          { title: { contains: 'raw coconut', mode: 'insensitive' } },
          { title: { contains: 'pooja coconut', mode: 'insensitive' } },
          { title: { equals: 'coconut', mode: 'insensitive' } },
        ],
        NOT: [
          { title: { contains: 'oil', mode: 'insensitive' } },
          { title: { contains: 'peat', mode: 'insensitive' } },
          { title: { contains: 'brick', mode: 'insensitive' } },
          { title: { contains: 'powder', mode: 'insensitive' } },
          { title: { contains: 'scrubber', mode: 'insensitive' } },
          { title: { contains: 'coir', mode: 'insensitive' } },
          { subcategory: { contains: 'oil', mode: 'insensitive' } },
          { subcategory: { contains: 'peat', mode: 'insensitive' } },
          { subcategory: { contains: 'brick', mode: 'insensitive' } },
          { subcategory: { contains: 'powder', mode: 'insensitive' } },
          { subcategory: { contains: 'scrub', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'coconut-oil') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Coconut Oil', 'coconut-oil', 'oil', 'virgin coconut oil'] } },
          { subcategory: { contains: 'oil', mode: 'insensitive' } },
          { title: { contains: 'oil', mode: 'insensitive' } },
          { tags: { contains: 'oil', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'coconut-scrubber') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Coconut Scrubber', 'coconut-scrubber', 'scrubber', 'coir', 'brush'] } },
          { subcategory: { contains: 'scrubber', mode: 'insensitive' } },
          { subcategory: { contains: 'coir', mode: 'insensitive' } },
          { subcategory: { contains: 'scrub', mode: 'insensitive' } },
          { title: { contains: 'scrubber', mode: 'insensitive' } },
          { title: { contains: 'coir', mode: 'insensitive' } },
          { title: { contains: 'scrub', mode: 'insensitive' } },
          { tags: { contains: 'scrubber', mode: 'insensitive' } },
        ]
      })
    } else {
      andConditions.push({
        OR: [
          { subcategory: { contains: activeSub, mode: 'insensitive' } },
          { title: { contains: activeSub, mode: 'insensitive' } },
        ]
      })
    }
  }

  const rawSearch = searchParams.search || searchParams.q
  const searchQuery = (typeof rawSearch === 'string' ? rawSearch : Array.isArray(rawSearch) ? rawSearch[0] : '').trim()
  if (searchQuery) {
    andConditions.push({
      OR: [
        { title: { contains: searchQuery, mode: 'insensitive' } },
        { description: { contains: searchQuery, mode: 'insensitive' } },
        { subcategory: { contains: searchQuery, mode: 'insensitive' } },
        { tags: { contains: searchQuery, mode: 'insensitive' } },
      ],
    })
  }

  let where: any = { AND: andConditions }

  const sortParam = typeof searchParams.sort === 'string' ? searchParams.sort : ''
  let orderBy: any = [{ createdAt: 'desc' }, { isBestseller: 'desc' }]
  if (sortParam === 'price_asc') orderBy = { price: 'asc' }
  if (sortParam === 'price_desc') orderBy = { price: 'desc' }
  if (sortParam === 'newest') orderBy = { createdAt: 'desc' }
  if (sortParam === 'rating') orderBy = { rating: 'desc' }

  if (typeof searchParams.minPrice === 'string' && searchParams.minPrice) {
    where.price = { ...where.price, gte: parseFloat(searchParams.minPrice) }
  }
  if (typeof searchParams.maxPrice === 'string' && searchParams.maxPrice) {
    where.price = { ...where.price, lte: parseFloat(searchParams.maxPrice) }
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
  if (activeSub && products.length === 0) {
    const allCoconuts = await prisma.product.findMany({ where: baseCategoryWhere, orderBy })
    products = allCoconuts.filter(p => {
      const s = (p.subcategory || '').toLowerCase()
      const t = (p.title || '').toLowerCase()

      if (activeSub === 'cocopeat-bricks') {
        const isPowder = s.includes('powder') || t.includes('powder')
        if (isPowder) return false
        return (
          s.includes('brick') ||
          s.includes('block') ||
          ['5kg', '10kg', '20kg', 'bulk', 'cocopeat-bricks', 'cocopeat bricks'].includes(s) ||
          t.includes('brick') ||
          t.includes('block') ||
          t.includes('5 kg') ||
          t.includes('5kg') ||
          t.includes('10 kg') ||
          t.includes('10kg') ||
          t.includes('20 kg') ||
          t.includes('20kg') ||
          (t.includes('cocopeat') && !isPowder)
        )
      }
      if (activeSub === 'cocopeat-powder') {
        const isBrick = s.includes('brick') || s.includes('block') || t.includes('brick') || t.includes('block')
        if (isBrick) return false
        return (
          s.includes('powder') ||
          t.includes('powder') ||
          (t.includes('cocopeat') && !isBrick && !['5kg', '10kg', '20kg', 'bulk'].includes(s))
        )
      }
      if (activeSub === 'coconut') {
        const isOil = s.includes('oil') || t.includes('oil')
        const isPeat = s.includes('peat') || t.includes('peat') || s.includes('brick') || s.includes('powder') || t.includes('brick') || t.includes('powder')
        const isScrubber = s.includes('scrub') || s.includes('coir') || t.includes('scrub') || t.includes('coir')
        if (isOil || isPeat || isScrubber) return false
        return s.includes('coconut') || t.includes('coconut')
      }
      if (activeSub === 'coconut-oil') {
        return s.includes('oil') || t.includes('oil')
      }
      if (activeSub === 'coconut-scrubber') {
        return s.includes('scrubber') || s.includes('coir') || s.includes('scrub') || t.includes('scrubber') || t.includes('coir') || t.includes('scrub')
      }
      return s.includes(activeSub) || t.includes(activeSub)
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
    images: sanitizeProductImages(p.id, p.images),
    specs: parseJSON(p.specs, {}),
    variants: sanitizeProductVariants(p.id, p.variants),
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

  const bannerImg = banner?.image ? sanitizeBannerImage(banner) : null

  return (
    <>
      <Header />
      <main className="min-h-screen">
        {bannerImg ? (
          <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#14532D]">
            <img 
              src={bannerImg} 
              alt={banner?.title || 'Coconut Products'} 
              className="w-full h-full object-cover object-center block" 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
            <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
              <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
                Sourced from Salem, Tamil Nadu · {parsed.length} {parsed.length === 1 ? 'Product' : 'Products'} · Pan-India Delivery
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

        {/* Filter Navigation Bar (Horizontal Swipeable Pills with smooth Link transitions) */}
        <div className="sticky top-[94px] lg:top-[80px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => {
                const isSelected = activeSub === f.value.toLowerCase()
                return (
                  <Link 
                    key={f.value} 
                    href={f.value ? `/coconut-products?subcategory=${f.value}` : '/coconut-products'}
                    scroll={false}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isSelected 
                        ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/25 scale-[1.02]' 
                        : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                    }`}
                  >
                    <span>{f.label}</span>
                  </Link>
                )
              })}
            </div>
          </div>
        </div>

        {/* Product Grid Area */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
          <ProductGrid 
            products={parsed as any} 
            theme="cocopeat" 
            activeSubcategoryName={filters.find(f => f.value.toLowerCase() === activeSub && f.value !== '')?.label}
          />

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
