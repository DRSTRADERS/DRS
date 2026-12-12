import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ClothesCatalog from '@/components/clothes/ClothesCatalog'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { normalizeSareeCollection } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { unstable_noStore as noStore } from 'next/cache'

export const metadata: Metadata = {
  title: 'Shop Pure Silk & Designer Sarees Online — Kanchipuram, Banarasi, Kubera Pattu | DRS TRADERS',
  description: 'Explore exquisite Kanchipuram Silk, Banarasi Botty Semi Katan, Kubera Pattu, and Linen Cotton Sarees direct from Salem weavers. Pan-India express shipping & UPI / COD available.',
  keywords: [
    'salem silk sarees',
    'kanchipuram silk saree online',
    'banarasi semi katan saree',
    'kubera pattu saree',
    'linen cotton saree',
    'buy sarees online india',
    'DRS TRADERS sarees',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/sarees',
  },
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

function SareeLoadingSkeleton({ bannerImg }: { bannerImg: string }) {
  return (
    <main className="min-h-screen">
      <div className="relative w-full h-[200px] xs:h-[230px] sm:h-[290px] md:h-[350px] lg:h-[390px] overflow-hidden bg-[#1a0526]">
        <img src={bannerImg} alt="DRS Traders Saree Collection" className="w-full h-full object-cover object-center block" />
      </div>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-10 bg-white/70 rounded-full w-72 mb-6 animate-pulse" />
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-64 bg-white/70 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    </main>
  )
}

export default async function SareesPage({ searchParams }: { searchParams: Record<string, string | string[] | undefined> }) {
  noStore()
  const activeCol = normalizeSareeCollection(searchParams?.collection || searchParams?.subcategory)

  let products: any[] = []
  let sareeBanner: any = null

  try {
    const res = await Promise.all([
      prisma.product.findMany({
        where: {
          isActive: true,
          category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'] },
        },
        orderBy: [{ createdAt: 'desc' }, { isBestseller: 'desc' }],
      }),
      prisma.banner.findFirst({
        where: {
          isActive: true,
          OR: [{ type: 'saree' }, { type: 'clothes' }, { type: 'category' }],
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ])
    products = res[0]
    sareeBanner = res[1]
  } catch (dbErr) {
    console.error('SareesPage: DB fallback triggered:', dbErr)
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
            price: v.price !== undefined && v.price !== null && v.price !== '' ? Number(v.price) : p.price,
            mrp: v.mrp !== undefined && v.mrp !== null && v.mrp !== '' ? Number(v.mrp) : p.mrp,
            stock: v.stock !== undefined && v.stock !== null ? Number(v.stock) : p.stock,
            images: v.images?.length > 0 ? v.images : (v.image ? [v.image] : p.images),
            slug: `${p.slug}?v=${encodeURIComponent(variantName)}`,
            selectedVariant: v,
            variants: [],
          })
        }
      }
    }
    return expanded
  }

  const parsed = expandVariants(
    products.map(p => ({
      ...p,
      images: sanitizeProductImages(p.id, p.images, p.updatedAt),
      specs: parseJSON(p.specs, {}),
      variants: sanitizeProductVariants(p.id, p.variants, p.updatedAt),
      tags: parseJSON(p.tags, []),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }))
  )

  const bannerImg = sareeBanner ? sanitizeBannerImage(sareeBanner) : '/saree-banner.jpg'

  return (
    <>
      <Header />
      <Suspense fallback={<SareeLoadingSkeleton bannerImg={bannerImg} />}>
        <ClothesCatalog
          initialProducts={parsed}
          bannerImg={bannerImg}
          bannerTitle={sareeBanner?.title}
          initialSubcategory={activeCol}
        />
      </Suspense>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
