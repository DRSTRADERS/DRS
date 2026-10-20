import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop Clothes — Shirt, Saree, Pant & Vesti Online',
  description: 'Shop premium Clothes from DRS TRADERS — Shirt, Saree, Pant, and Vesti. Handpicked pure silk, cotton, daily wear & traditional handlooms. Pan-India shipping, COD & UPI available. Based in Salem, Tamil Nadu.',
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ClothesPage({ searchParams }: { searchParams: Record<string, string> }) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
      { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
    ]
  }

  const sub = (searchParams.subcategory || '').toLowerCase().trim()
  let where: any = { ...baseCategoryWhere }

  if (sub) {
    if (sub === 'shirt') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'shirt', mode: 'insensitive' } },
              { title: { contains: 'shirt', mode: 'insensitive' } },
              { tags: { contains: 'shirt', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub === 'saree') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'saree', mode: 'insensitive' } },
              { subcategory: { in: ['silk', 'SILK', 'Silk', 'designer', 'Designer', 'linen', 'Linen', 'cotton', 'Cotton', 'pattu', 'Pattu'] } },
              { title: { contains: 'saree', mode: 'insensitive' } },
              { category: { in: ['saree', 'Saree', 'SAREE'] } },
              { tags: { contains: 'saree', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub === 'pant') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'pant', mode: 'insensitive' } },
              { subcategory: { contains: 'trouser', mode: 'insensitive' } },
              { subcategory: { contains: 'chino', mode: 'insensitive' } },
              { title: { contains: 'pant', mode: 'insensitive' } },
              { title: { contains: 'trouser', mode: 'insensitive' } },
              { tags: { contains: 'pant', mode: 'insensitive' } },
            ]
          }
        ]
      }
    } else if (sub === 'vesti') {
      where = {
        AND: [
          baseCategoryWhere,
          {
            OR: [
              { subcategory: { contains: 'vesti', mode: 'insensitive' } },
              { subcategory: { contains: 'dhoti', mode: 'insensitive' } },
              { subcategory: { contains: 'veshti', mode: 'insensitive' } },
              { title: { contains: 'vesti', mode: 'insensitive' } },
              { title: { contains: 'dhoti', mode: 'insensitive' } },
              { title: { contains: 'veshti', mode: 'insensitive' } },
              { tags: { contains: 'vesti', mode: 'insensitive' } },
              { tags: { contains: 'dhoti', mode: 'insensitive' } },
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
              { tags: { contains: sub, mode: 'insensitive' } },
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
        ]
      }
    ]
  }

  let [products, clothesBanner] = await Promise.all([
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

  // Fallback in-memory filter: guarantees zero lost products across PostgreSQL naming variations
  if (sub && products.length === 0) {
    const allClothes = await prisma.product.findMany({ where: baseCategoryWhere, orderBy })
    products = allClothes.filter(p => {
      const s = (p.subcategory || '').toLowerCase()
      const t = (p.title || '').toLowerCase()
      const tags = (p.tags || '').toLowerCase()
      const c = (p.category || '').toLowerCase()

      if (sub === 'shirt') {
        return s.includes('shirt') || t.includes('shirt') || tags.includes('shirt')
      }
      if (sub === 'saree') {
        return s.includes('saree') || ['silk', 'designer', 'linen', 'cotton', 'pattu'].some(k => s.includes(k)) || t.includes('saree') || c === 'saree' || tags.includes('saree')
      }
      if (sub === 'pant') {
        return s.includes('pant') || s.includes('trouser') || s.includes('chino') || t.includes('pant') || t.includes('trouser')
      }
      if (sub === 'vesti') {
        return s.includes('vesti') || s.includes('veshti') || s.includes('dhoti') || t.includes('vesti') || t.includes('dhoti') || t.includes('veshti')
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
    { label: 'All Clothes', value: '' },
    { label: 'Shirt', value: 'shirt' },
    { label: 'Saree', value: 'saree' },
    { label: 'Pant', value: 'pant' },
    { label: 'Vesti', value: 'vesti' },
  ]

  const activeSub = (searchParams.subcategory || '').toLowerCase().trim()

  return (
    <>
      <Header />
      <main className="pt-16 min-h-screen">
        {/* Full-width Immersive Clothes Hero Banner */}
        <div className="relative w-full h-[240px] xs:h-[300px] sm:h-[380px] md:h-[440px] lg:h-[480px] overflow-hidden bg-[#1a0528]">
          <img 
            src={clothesBanner?.image || '/saree-banner.jpg'} 
            alt={clothesBanner?.title || 'DRS Traders Clothes Collection'} 
            className="w-full h-full object-cover object-center block transform scale-105 transition-transform duration-1000" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/20 pointer-events-none" />
          <div className="absolute inset-0 flex flex-col justify-end items-center text-center p-6 sm:p-10 z-10">
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.25em] text-amber-300 bg-black/60 px-3.5 py-1 rounded-full border border-amber-400/30 backdrop-blur-md mb-2 sm:mb-3 shadow-md">
              Salem Traditional & Modern Textiles
            </span>
            <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight drop-shadow-md mb-2">
              Clothes Collection
            </h1>
            <p className="text-stone-200 text-xs sm:text-sm max-w-md hidden xs:block mb-3 leading-relaxed">
              Exquisite pure silk sarees, tailored shirts, comfort daily pants & authentic handloom vestis.
            </p>
            <p className="text-white text-[10px] sm:text-xs font-medium bg-black/60 px-4 py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
              {parsed.length} Premium Clothes · Pan-India Express Delivery
            </p>
          </div>
        </div>

        {/* Filter Navigation Bar (Horizontal Swipeable Pills) */}
        <div className="sticky top-[64px] sm:top-[69px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => {
                const isSelected = activeSub === f.value.toLowerCase()
                return (
                  <a
                    key={f.value}
                    href={f.value ? `/clothes?subcategory=${f.value}` : '/clothes'}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? 'bg-purple-900 text-white shadow-md shadow-purple-900/25 scale-[1.02]'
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
          <ProductGrid products={parsed as any} theme="saree" />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
