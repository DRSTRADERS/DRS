import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ClothesCatalog from '@/components/clothes/ClothesCatalog'
import { prisma } from '@/lib/prisma'
import { sanitizeBannerImage } from '@/lib/sanitizeImages'
import { fetchSanitizedActiveSarees, expandProductVariants } from '@/lib/catalog'
import { normalizeSareeCollection } from '@/lib/constants'
import type { Metadata } from 'next'
import { Suspense } from 'react'
import { unstable_noStore as noStore } from 'next/cache'

export const metadata: Metadata = {
  title: 'Shop Salem & Elampillai Silk Sarees Online — Kanchipuram, Kubera Pattu & Linen',
  description: 'Explore authentic Salem silk sarees, Elampillai soft pattu sarees, Kanchipuram zari borders, Banarasi semi-katan, Kubera Pattu, and linen cotton sarees direct from Salem weavers. Pan-India express shipping & COD.',
  keywords: [
    'saree',
    'salem saree',
    'salem silk sarees',
    'elampillai saree',
    'elampillai pattu saree',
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

  let sanitizedProducts: any[] = []
  let sareeBanner: any = null

  try {
    const res = await Promise.all([
      fetchSanitizedActiveSarees(),
      prisma.banner.findFirst({
        where: {
          isActive: true,
          OR: [{ type: 'saree' }, { type: 'clothes' }, { type: 'category' }],
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ])
    sanitizedProducts = res[0]
    sareeBanner = res[1]
  } catch (dbErr) {
    console.error('SareesPage: DB fallback triggered:', dbErr)
  }

  const parsed = expandProductVariants(sanitizedProducts)
  const bannerImg = sareeBanner ? sanitizeBannerImage(sareeBanner) : '/saree-banner.jpg'
  const baseUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')
  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Salem & Elampillai Silk & Designer Sarees — DRS TRADERS',
    url: `${baseUrl}/sarees`,
    description: 'Pure Salem Silk, Elampillai Pattu, Kanchipuram, Banarasi, Kubera Pattu & Linen Cotton Sarees online.',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${baseUrl}/` },
        { '@type': 'ListItem', position: 2, name: 'Sarees', item: `${baseUrl}/sarees` },
      ],
    },
  }

  return (
    <>
      <Header />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd).replace(/</g, '\\u003c') }}
      />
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
