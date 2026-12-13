import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import HeroSection from '@/components/home/HeroSection'
import CategoryGrid from '@/components/home/CategoryGrid'
import BestsellerCarousel from '@/components/home/BestsellerCarousel'
import TrustBlock from '@/components/home/TrustBlock'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { unstable_noStore as noStore } from 'next/cache'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { getSareeCollectionSlug } from '@/lib/constants'
import FadeIn from '@/components/ui/FadeIn'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function HomePage() {
  noStore()
  let sareeProducts: any[] = []
  let banners: any[] = []

  try {
    const results = await Promise.all([
      prisma.product.findMany({
        where: {
          isActive: true,
          category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'] },
        },
        orderBy: [{ isBestseller: 'desc' }, { createdAt: 'desc' }],
      }),
      prisma.banner.findMany({
        where: { isActive: true, type: { in: ['hero', 'saree', 'clothes'] } },
        orderBy: [{ order: 'asc' }, { updatedAt: 'desc' }],
      }),
    ])
    sareeProducts = results[0]
    banners = results[1]
  } catch (dbErr) {
    console.error('HomePage: Database query fallback triggered:', dbErr)
  }

  const expandVariants = (items: any[]) => {
    const cards: any[] = []
    for (const p of items) {
      cards.push({ ...p, variants: [] })
      if (Array.isArray(p.variants) && p.variants.length > 0) {
        for (const v of p.variants) {
          if (!v) continue
          const variantName = v.label || v.color || v.packSize || 'Option'
          cards.push({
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
    return cards
  }

  const sanitizedProducts = sareeProducts.map(p => ({
    ...p,
    images: sanitizeProductImages(p.id, p.images, p.updatedAt),
    specs: parseJSON(p.specs, {}),
    variants: sanitizeProductVariants(p.id, p.variants, p.updatedAt),
    tags: parseJSON(p.tags, []),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }))

  const collectionGroups = [
    {
      id: 'kanchipuram',
      title: 'Kanchipuram Silk',
      badgeText: 'Royal Heritage Silk',
      subtitle: 'Radiant zari korvai borders, bridal weaves, and semi-kanchivaram celebration sarees.',
      viewAllHref: '/sarees?collection=kanchipuram',
      viewAllLabel: 'Explore Kanchipuram',
      match: (slug: string) => slug === 'kanchipuram',
    },
    {
      id: 'banarasi-kubera',
      title: 'Banarasi & Kubera Pattu',
      badgeText: 'Festive & Soft Pattu',
      subtitle: 'Rich Banarasi brocades and luminous Kubera Pattu color variations for festive occasions.',
      viewAllHref: '/sarees?collection=kubera-pattu',
      viewAllLabel: 'Shop Banarasi & Pattu',
      match: (slug: string) => slug === 'banarasi' || slug === 'kubera-pattu',
    },
    {
      id: 'linen',
      title: 'Linen & Cotton Sarees',
      badgeText: 'Everyday Grace & Elegance',
      subtitle: 'Breathable Salem linen cotton sarees and digital printed shades for effortless daily elegance.',
      viewAllHref: '/sarees?collection=linen-cotton',
      viewAllLabel: 'Browse Linen & Cotton',
      match: (slug: string) => slug === 'linen-cotton',
    },
  ]

  const matchedIds = new Set<string>()
  const collectionSections = collectionGroups
    .map((group) => {
      const matched = sanitizedProducts.filter((p) => {
        const slug = getSareeCollectionSlug(p)
        const ok = group.match(slug)
        if (ok) matchedIds.add(p.id)
        return ok
      })
      return {
        ...group,
        cards: expandVariants(matched),
      }
    })
    .filter((sec) => sec.cards.length > 0)

  const otherSarees = expandVariants(sanitizedProducts.filter((p) => !matchedIds.has(p.id)))

  const sanitizedBanners = banners.map(b => {
    const rawLink = (b.link || '').toLowerCase()
    const safeLink =
      rawLink.includes('coconut') || rawLink.includes('cocopeat') || rawLink.includes('clothes')
        ? '/sarees'
        : b.link
    return {
      ...b,
      link: safeLink,
      image: sanitizeBannerImage(b),
      createdAt: b.createdAt.toISOString(),
      updatedAt: b.updatedAt.toISOString(),
    }
  })

  return (
    <>
      <Header />
      <main className="overflow-x-hidden">
        <h1 className="sr-only">
          DRS TRADERS — Kanchipuram Silk, Banarasi, Kubera Pattu &amp; Linen Cotton Sarees | Salem, Tamil Nadu
        </h1>
        <HeroSection banners={sanitizedBanners} />

        <FadeIn delay={0.1}>
          <CategoryGrid />
        </FadeIn>

        <div className="content-visibility-auto">
          {collectionSections.map((sec, idx) => (
            <FadeIn key={sec.id} delay={0.05 * (idx % 3)}>
              <BestsellerCarousel
                title={sec.title}
                subtitle={sec.subtitle}
                badgeText={sec.badgeText}
                viewAllHref={sec.viewAllHref}
                viewAllLabel={sec.viewAllLabel}
                alternateBg={idx % 2 === 1}
                products={sec.cards as any}
                theme="saree"
              />
            </FadeIn>
          ))}

          {otherSarees.length > 0 && (
            <FadeIn delay={0.1}>
              <BestsellerCarousel
                title="More Signature Sarees"
                subtitle="Curated silk and designer sarees direct from Salem looms."
                badgeText="Curated Heritage Collection"
                viewAllHref="/sarees"
                viewAllLabel="Explore All"
                alternateBg={collectionSections.length % 2 === 1}
                products={otherSarees as any}
                theme="saree"
              />
            </FadeIn>
          )}
        </div>

        <div className="content-visibility-auto">
          <FadeIn delay={0.2} direction="none">
            <TrustBlock />
          </FadeIn>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
