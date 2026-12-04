import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import CoconutCatalog from '@/components/coconut/CoconutCatalog'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { normalizeCoconutSubcategory } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'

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

function CoconutLoadingSkeleton({ bannerImg }: { bannerImg?: string | null }) {
  return (
    <main className="min-h-screen">
      {bannerImg ? (
        <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#14532D]">
          <img src={bannerImg} alt="Coconut Products" className="w-full h-full object-cover object-center block" />
        </div>
      ) : (
        <div className="h-44 sm:h-60 bg-emerald-950" />
      )}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-stone-100 rounded-full w-80 mb-6 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-64 bg-stone-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  )
}

export default async function CoconutProductsPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  const baseCategoryWhere = {
    isActive: true,
    OR: [
      { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
      { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
    ]
  }

  const subParam = searchParams?.subcategory
  const activeSub = normalizeCoconutSubcategory(subParam)

  let products: any[] = []
  let banner: any = null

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
            { type: 'coconut_products' },
            { type: 'cocopeat' },
          ],
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ])
    products = res[0]
    banner = res[1]
  } catch (dbErr) {
    console.error('CoconutProductsPage: DB fallback triggered:', dbErr)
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

  const bannerImg = banner?.image ? sanitizeBannerImage(banner) : null

  return (
    <>
      <Header />
      <Suspense fallback={<CoconutLoadingSkeleton bannerImg={bannerImg} />}>
        <CoconutCatalog
          initialProducts={parsed}
          bannerImg={bannerImg}
          bannerTitle={banner?.title}
          initialSubcategory={activeSub}
        />
      </Suspense>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
