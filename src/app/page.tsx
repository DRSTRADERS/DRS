import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import HeroSection from '@/components/home/HeroSection'
import AudienceHookBar, { type StoryItem, type PublicOffer } from '@/components/home/AudienceHookBar'
import SilkRailShowcase from '@/components/home/SilkRailShowcase'
import MoodsArchGallery from '@/components/home/MoodsArchGallery'
import TryTheLookSection from '@/components/home/TryTheLookSection'
import PickASilkDeck from '@/components/home/PickASilkDeck'
import BestsellerCarousel from '@/components/home/BestsellerCarousel'
import TrustBlock from '@/components/home/TrustBlock'
import SareeHeritageSeo from '@/components/home/SareeHeritageSeo'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { unstable_noStore as noStore } from 'next/cache'
import { sanitizeBannerImage } from '@/lib/sanitizeImages'
import { fetchSanitizedActiveSarees, expandProductVariants } from '@/lib/catalog'
import { getSareeCollectionSlug } from '@/lib/constants'
import { formatPrice } from '@/lib/utils'
import FadeIn from '@/components/ui/FadeIn'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: {
    absolute: 'DRS TRADERS — Salem & Elampillai Silk Sarees Online | Kanchipuram, Pattu & Linen',
  },
  description:
    'Shop authentic Salem sarees, Elampillai pattu sarees, Kanchipuram silk, Kubera Pattu, Banarasi & linen cotton sarees direct from Salem weavers. Pan-India shipping & COD.',
  alternates: {
    canonical: 'https://www.drstraders.in/',
  },
}

let lastKnownBanners: any[] = []
let lastKnownOffer: PublicOffer | null = null

export default async function HomePage() {
  noStore()
  let sanitizedProducts: any[] = []
  let banners: any[] = []
  let featuredOffer: PublicOffer | null = null

  try {
    const now = new Date()
    sanitizedProducts = await fetchSanitizedActiveSarees({ releaseAfter: false })

    try {
      const dbBanners = await prisma.banner.findMany({
        where: { isActive: true, type: { in: ['hero', 'saree', 'clothes'] } },
        orderBy: [{ order: 'asc' }, { updatedAt: 'desc' }],
      })
      banners = dbBanners
      if (dbBanners.length > 0) lastKnownBanners = dbBanners
    } catch (bannerErr) {
      console.error('HomePage banners fallback triggered:', bannerErr)
      banners = lastKnownBanners
    }

    try {
      const dbCoupons = await prisma.coupon.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
        },
        orderBy: [{ value: 'desc' }, { createdAt: 'desc' }],
        take: 5,
      })
      const validCoupon = dbCoupons.find((c) => c.maxUses === null || c.usedCount < c.maxUses)
      if (validCoupon) {
        featuredOffer = {
          code: validCoupon.code,
          type: validCoupon.type,
          value: validCoupon.value,
          minOrder: validCoupon.minOrder,
        }
        lastKnownOffer = featuredOffer
      }
    } catch (couponErr) {
      console.error('HomePage coupons fallback triggered:', couponErr)
      featuredOffer = lastKnownOffer
    }
  } catch (dbErr) {
    console.error('HomePage: Database query fallback triggered:', dbErr)
  } finally {
    await releaseIdlePrisma()
  }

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
        cards: expandProductVariants(matched),
      }
    })
    .filter((sec) => sec.cards.length > 0)

  const otherSarees = expandProductVariants(sanitizedProducts.filter((p) => !matchedIds.has(p.id)))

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

  const findPreviewFor = (matcher: (p: any) => boolean) => {
    const matches = sanitizedProducts.filter(matcher)
    if (matches.length === 0) return null
    const minPrice = Math.min(...matches.map((p) => Number(p.price) || 0).filter((n) => n > 0))
    return {
      image: matches[0]?.images?.[0] || '/saree-banner.jpg',
      startingPrice: Number.isFinite(minPrice) && minPrice > 0 ? formatPrice(minPrice) : undefined,
      count: matches.length,
    }
  }

  const kanchipuramPreview = findPreviewFor((p) => getSareeCollectionSlug(p) === 'kanchipuram')
  const banarasiPreview = findPreviewFor((p) => getSareeCollectionSlug(p) === 'banarasi')
  const kuberaPreview = findPreviewFor((p) => getSareeCollectionSlug(p) === 'kubera-pattu')
  const linenPreview = findPreviewFor((p) => getSareeCollectionSlug(p) === 'linen-cotton')
  const festivePreview = kuberaPreview || banarasiPreview
  const bestsellerProd = sanitizedProducts.find((p) => p.isBestseller) || sanitizedProducts[0]
  const budgetProd = sanitizedProducts.find((p) => Number(p.price) <= 1500) || sanitizedProducts[sanitizedProducts.length - 1]
  const fallbackHeroImg = sanitizedProducts[0]?.images?.[0] || '/saree-banner.jpg'

  const stories: StoryItem[] = sanitizedProducts.length > 0 ? [
    {
      label: 'All Sarees',
      sublabel: `${sanitizedProducts.length} styles`,
      href: '/sarees',
      image: fallbackHeroImg,
      badge: 'New',
    },
    ...(bestsellerProd ? [{
      label: 'Bestsellers',
      sublabel: 'Top rated',
      href: '/sarees?filter=bestsellers',
      image: bestsellerProd.images?.[0] || fallbackHeroImg,
      badge: 'Hot',
    }] : []),
    ...(kanchipuramPreview ? [{
      label: 'Kanchipuram',
      sublabel: kanchipuramPreview.startingPrice ? `From ${kanchipuramPreview.startingPrice}` : 'Royal Silk',
      href: '/sarees?collection=kanchipuram',
      image: kanchipuramPreview.image,
    }] : []),
    ...(kuberaPreview ? [{
      label: 'Kubera Pattu',
      sublabel: kuberaPreview.startingPrice ? `From ${kuberaPreview.startingPrice}` : 'Festive Pattu',
      href: '/sarees?collection=kubera-pattu',
      image: kuberaPreview.image,
    }] : []),
    ...(banarasiPreview ? [{
      label: 'Banarasi',
      sublabel: banarasiPreview.startingPrice ? `From ${banarasiPreview.startingPrice}` : 'Zari Brocade',
      href: '/sarees?collection=banarasi',
      image: banarasiPreview.image,
    }] : []),
    ...(linenPreview ? [{
      label: 'Linen Cotton',
      sublabel: linenPreview.startingPrice ? `From ${linenPreview.startingPrice}` : 'Daily Grace',
      href: '/sarees?collection=linen-cotton',
      image: linenPreview.image,
    }] : []),
    ...(budgetProd ? [{
      label: 'Under ₹1,500',
      sublabel: 'Value Picks',
      href: '/sarees?maxPrice=1500',
      image: budgetProd.images?.[0] || fallbackHeroImg,
      badge: 'Deal',
    }] : []),
  ] : []

  const allExpandedCards = expandProductVariants(sanitizedProducts)
  const usedThumbSet = new Set(
    [kanchipuramPreview?.image, kuberaPreview?.image, banarasiPreview?.image, linenPreview?.image].filter(Boolean)
  )
  const distinctElampillaiCard =
    allExpandedCards.find((c) => c?.images?.[0] && !usedThumbSet.has(c.images[0])) ||
    sanitizedProducts.find((p) => p?.images?.[0] && !usedThumbSet.has(p.images[0]))
  const elampillaiPreview = distinctElampillaiCard
    ? {
        image: distinctElampillaiCard.images[0],
        startingPrice: formatPrice(distinctElampillaiCard.price),
        count: 1,
      }
    : kanchipuramPreview || kuberaPreview

  const silkDeckPreviews = {
    kanchipuram: kanchipuramPreview,
    kubera: kuberaPreview,
    banarasi: banarasiPreview,
    linen: linenPreview,
    elampillai: elampillaiPreview,
  }

  return (
    <>
      <Header />
      <main className="overflow-x-hidden">
        <h1 className="sr-only">
          DRS TRADERS — Salem Sarees, Elampillai Pattu Sarees, Kanchipuram Silk, Banarasi, Kubera Pattu &amp; Linen Cotton Sarees | Salem, Tamil Nadu
        </h1>
        <HeroSection banners={sanitizedBanners} />

        <AudienceHookBar stories={stories} featuredOffer={featuredOffer} />

        <SilkRailShowcase products={allExpandedCards as any} />

        <MoodsArchGallery products={allExpandedCards as any} />

        <TryTheLookSection products={sanitizedProducts as any} />

        <PickASilkDeck previews={silkDeckPreviews} />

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

        <SareeHeritageSeo />
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
