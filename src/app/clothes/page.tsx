import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ClothesCatalog from '@/components/clothes/ClothesCatalog'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { normalizeClothesSubcategory } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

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

function ClothesLoadingSkeleton({ bannerImg }: { bannerImg: string }) {
  return (
    <main className="min-h-screen">
      <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#2a060b]">
        <img src={bannerImg} alt="DRS Traders Clothes" className="w-full h-full object-cover object-center block" />
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-stone-100 rounded-full w-72 mb-6 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-64 bg-stone-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  )
}

export default async function ClothesPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
      { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
    ]
  }

  const subParam = searchParams?.subcategory
  const activeSub = normalizeClothesSubcategory(subParam)

  let products: any[] = []
  let clothesBanner: any = null

  try {
    const res = await Promise.all([
      prisma.product.findMany({
        where: baseCategoryWhere,
        orderBy: [{ createdAt: 'desc' }, { isBestseller: 'desc' }]
      }),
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
    products = res[0]
    clothesBanner = res[1]
  } catch (dbErr) {
    console.error('ClothesPage: DB fallback triggered:', dbErr)
  }

  const expandVariants = (items: any[]) => {
    const expanded = []
    for (const p of items) {
      expanded.push({ ...p, variants: [] })
      if (p.variants && Array.isArray(p.variants) && p.variants.length > 0) {
        for (const v of p.variants) {
          if (!v) continue
          const variantName = v.label || v.color || v.packSize || 'Option'
          expanded.push({
            ...p,
            title: `${p.title} - ${variantName}`,
            price: v.price || p.price,
            mrp: v.mrp || p.mrp,
            stock: v.stock !== undefined ? v.stock : p.stock,
            images: v.images?.length > 0 ? v.images : (v.image ? [v.image] : p.images),
            slug: `${p.slug}?v=${encodeURIComponent(variantName)}`,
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

  const bannerImg = clothesBanner ? sanitizeBannerImage(clothesBanner) : '/saree-banner.jpg'

  return (
    <>
      <Header />
      <Suspense fallback={<ClothesLoadingSkeleton bannerImg={bannerImg} />}>
        <ClothesCatalog
          initialProducts={parsed}
          bannerImg={bannerImg}
          bannerTitle={clothesBanner?.title}
          initialSubcategory={activeSub}
        />
      </Suspense>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
