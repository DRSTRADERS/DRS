import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductGrid from '@/components/product/ProductGrid'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { normalizeClothesSubcategory } from '@/lib/constants'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Shop Clothes Online — Silk Sarees, Cotton Shirts, Pants & Vestis | DRS TRADERS',
  description: 'Shop authentic South Indian textiles from DRS TRADERS, Salem: Handpicked Kanchipuram silk sarees, soft cotton sarees, pure cotton shirts, trousers, and traditional vestis. COD & Pan-India delivery available.',
  keywords: [
    'clothes online shopping',
    'salem silk sarees',
    'kanchipuram silk saree online',
    'cotton sarees salem',
    'mens cotton shirts',
    'traditional south indian vesti',
    'buy sarees cash on delivery',
    'DRS TRADERS clothes',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/clothes',
  },
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ClothesPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
      { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
    ]
  }

  const subParam = searchParams.subcategory
  const activeSub = normalizeClothesSubcategory(subParam)

  const andConditions: any[] = [
    { isActive: true },
    baseCategoryWhere,
  ]

  if (activeSub) {
    if (activeSub === 'shirt') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Shirt', 'shirt', 'SHIRT', 'shirts'] } },
          { subcategory: { contains: 'shirt', mode: 'insensitive' } },
          { title: { contains: 'shirt', mode: 'insensitive' } },
          { tags: { contains: 'shirt', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'saree') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Saree', 'saree', 'SAREE', 'sarees', 'silk', 'designer', 'linen', 'cotton', 'pattu'] } },
          { subcategory: { contains: 'saree', mode: 'insensitive' } },
          { title: { contains: 'saree', mode: 'insensitive' } },
          { title: { contains: 'pattu', mode: 'insensitive' } },
          { title: { contains: 'silk', mode: 'insensitive' } },
          { category: { in: ['saree', 'Saree', 'SAREE'] } },
          { tags: { contains: 'saree', mode: 'insensitive' } },
        ],
        NOT: [
          { subcategory: { in: ['Shirt', 'Pant', 'Vesti', 'shirt', 'pant', 'vesti'] } },
          { title: { contains: 'shirt', mode: 'insensitive' } },
          { title: { contains: 'pant', mode: 'insensitive' } },
          { title: { contains: 'trouser', mode: 'insensitive' } },
          { title: { contains: 'vesti', mode: 'insensitive' } },
          { title: { contains: 'dhoti', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'pant') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Pant', 'pant', 'PANT', 'pants', 'trouser', 'trousers', 'chino', 'chinos'] } },
          { subcategory: { contains: 'pant', mode: 'insensitive' } },
          { subcategory: { contains: 'trouser', mode: 'insensitive' } },
          { subcategory: { contains: 'chino', mode: 'insensitive' } },
          { title: { contains: 'pant', mode: 'insensitive' } },
          { title: { contains: 'trouser', mode: 'insensitive' } },
          { tags: { contains: 'pant', mode: 'insensitive' } },
        ]
      })
    } else if (activeSub === 'vesti') {
      andConditions.push({
        OR: [
          { subcategory: { in: ['Vesti', 'vesti', 'VESTI', 'vestis', 'veshti', 'veshtis', 'dhoti', 'dhotis'] } },
          { subcategory: { contains: 'vesti', mode: 'insensitive' } },
          { subcategory: { contains: 'dhoti', mode: 'insensitive' } },
          { subcategory: { contains: 'veshti', mode: 'insensitive' } },
          { title: { contains: 'vesti', mode: 'insensitive' } },
          { title: { contains: 'dhoti', mode: 'insensitive' } },
          { title: { contains: 'veshti', mode: 'insensitive' } },
          { tags: { contains: 'vesti', mode: 'insensitive' } },
          { tags: { contains: 'dhoti', mode: 'insensitive' } },
        ]
      })
    } else {
      andConditions.push({
        OR: [
          { subcategory: { contains: activeSub, mode: 'insensitive' } },
          { title: { contains: activeSub, mode: 'insensitive' } },
          { tags: { contains: activeSub, mode: 'insensitive' } },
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
      ]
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
  if (activeSub && products.length === 0) {
    const allClothes = await prisma.product.findMany({ where: baseCategoryWhere, orderBy })
    products = allClothes.filter(p => {
      const s = (p.subcategory || '').toLowerCase()
      const t = (p.title || '').toLowerCase()
      const tags = (p.tags || '').toLowerCase()
      const c = (p.category || '').toLowerCase()

      if (activeSub === 'shirt') {
        return s.includes('shirt') || t.includes('shirt') || tags.includes('shirt')
      }
      if (activeSub === 'saree') {
        const isOther = s.includes('shirt') || s.includes('pant') || s.includes('trouser') || s.includes('vesti') || s.includes('dhoti') ||
                        t.includes('shirt') || t.includes('pant') || t.includes('trouser') || t.includes('vesti') || t.includes('dhoti')
        if (isOther) return false
        return (
          s.includes('saree') ||
          ['silk', 'designer', 'linen', 'cotton', 'pattu'].some(k => s.includes(k)) ||
          t.includes('saree') ||
          t.includes('pattu') ||
          t.includes('silk') ||
          c === 'saree' ||
          tags.includes('saree')
        )
      }
      if (activeSub === 'pant') {
        return s.includes('pant') || s.includes('trouser') || s.includes('chino') || t.includes('pant') || t.includes('trouser')
      }
      if (activeSub === 'vesti') {
        return s.includes('vesti') || s.includes('veshti') || s.includes('dhoti') || t.includes('vesti') || t.includes('dhoti') || t.includes('veshti')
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
    { label: 'All Clothes', value: '' },
    { label: 'Shirt', value: 'shirt' },
    { label: 'Saree', value: 'saree' },
    { label: 'Pant', value: 'pant' },
    { label: 'Vesti', value: 'vesti' },
  ]

  const bannerImg = clothesBanner ? sanitizeBannerImage(clothesBanner) : '/saree-banner.jpg'

  return (
    <>
      <Header />
      <main className="min-h-screen">
        {/* Clothes Hero Banner */}
        <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#2a060b]">
          <img 
            src={bannerImg} 
            alt={clothesBanner?.title || 'DRS Traders Clothes Collection'} 
            className="w-full h-full object-cover object-center block" 
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
            <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
              {parsed.length} {parsed.length === 1 ? 'Product' : 'Products'} · Pan-India Express Delivery
            </p>
          </div>
        </div>

        {/* Filter Navigation Bar (Horizontal Swipeable Pills with smooth Link transitions) */}
        <div className="sticky top-[94px] lg:top-[80px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map(f => {
                const isSelected = activeSub === f.value.toLowerCase()
                return (
                  <Link
                    key={f.value}
                    href={f.value ? `/clothes?subcategory=${f.value}` : '/clothes'}
                    scroll={false}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? 'bg-purple-900 text-white shadow-md shadow-purple-900/25 scale-[1.02]'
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
            theme="saree" 
            activeSubcategoryName={filters.find(f => f.value.toLowerCase() === activeSub && f.value !== '')?.label}
          />
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
