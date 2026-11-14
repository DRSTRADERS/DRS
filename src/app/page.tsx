import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import HeroSection from '@/components/home/HeroSection'
import CategoryGrid from '@/components/home/CategoryGrid'
import BestsellerCarousel from '@/components/home/BestsellerCarousel'
import TrustBlock from '@/components/home/TrustBlock'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeBannerImage, sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'

import FadeIn from '@/components/ui/FadeIn'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  let sareeBestsellers: any[] = []
  let cocopeatProducts: any[] = []
  let banners: any[] = []

  try {
    const results = await Promise.all([
      prisma.product.findMany({
        where: {
          OR: [
            { category: { in: ['clothes', 'saree', 'Clothes', 'Saree', 'CLOTHES', 'SAREE'] } },
            { subcategory: { in: ['shirt', 'saree', 'pant', 'vesti', 'Shirt', 'Saree', 'Pant', 'Vesti', 'silk', 'cotton', 'designer', 'linen', 'pattu', 'dhoti', 'veshti', 'trouser', 'chinos'] } }
          ],
          isActive: true
        },
        orderBy: [{ createdAt: 'desc' }, { isBestseller: 'desc' }],
      }),
      prisma.product.findMany({
        where: {
          OR: [
            { category: { in: ['coconut_products', 'cocopeat', 'Coconut Products', 'Cocopeat', 'coconut', 'Coconut', 'COCONUT'] } },
            { subcategory: { in: ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber', 'Cocopeat Bricks', 'Cocopeat Powder', 'Coconut', 'Coconut Oil', 'Coconut Scrubber', '5kg', '10kg', '20kg', 'bulk'] } }
          ],
          isActive: true
        },
        orderBy: [{ createdAt: 'desc' }, { isBestseller: 'desc' }],
      }),
      prisma.banner.findMany({
        where: { isActive: true, type: 'hero' },
        orderBy: { order: 'asc' },
      }),
    ])
    sareeBestsellers = results[0]
    cocopeatProducts = results[1]
    banners = results[2]
  } catch (dbErr) {
    console.error('HomePage: Database query fallback triggered:', dbErr)
  }

  const expandVariants = (products: any[]) => {
    const expanded = []
    for (const p of products) {
      // Push the original base product
      expanded.push({ ...p, variants: [] })
      
      // Push any additional variations as separate products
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

  const sarees = expandVariants(sareeBestsellers.map(p => ({
    ...p,
    images: sanitizeProductImages(p.id, p.images),
    specs: parseJSON(p.specs, {}),
    variants: sanitizeProductVariants(p.id, p.variants),
    tags: parseJSON(p.tags, []),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  })))

  const coco = expandVariants(cocopeatProducts.map(p => ({
    ...p,
    images: sanitizeProductImages(p.id, p.images),
    specs: parseJSON(p.specs, {}),
    variants: sanitizeProductVariants(p.id, p.variants),
    tags: parseJSON(p.tags, []),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  })))

  const sanitizedBanners = banners.map(b => ({
    ...b,
    image: sanitizeBannerImage(b),
    createdAt: b.createdAt.toISOString(),
    updatedAt: b.updatedAt.toISOString(),
  }))

  return (
    <>
      <Header />
      <main className="overflow-x-hidden">
        {/* Primary SEO Heading for Google Crawler & Mobile-First Indexing */}
        <h1 className="sr-only">
          DRS TRADERS — Clothes & Coconut Products, Salem, Tamil Nadu | Buy Sarees, Shirts, Cocopeat Online
        </h1>
        <HeroSection banners={sanitizedBanners} />
        
        <FadeIn delay={0.1}>
          <CategoryGrid />
        </FadeIn>

        <div className="content-visibility-auto">
          <FadeIn delay={0.1}>
            <BestsellerCarousel title="Bestseller Clothes" products={sarees as any} theme="saree" />
          </FadeIn>
        </div>
        
        <div className="content-visibility-auto">
          <FadeIn delay={0.1}>
            <BestsellerCarousel title="Top Coconut Products" products={coco as any} theme="cocopeat" />
          </FadeIn>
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
