import { Suspense } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductDetail from '@/components/product/ProductDetail'
import { prisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'

interface Props {
  params: { slug: string }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await prisma.product.findFirst({
    where: {
      OR: [{ slug: params.slug }, { id: params.slug }],
      isActive: true,
    },
  })
  if (!product) return { title: 'Product Not Found' }

  const rawImages = sanitizeProductImages(product.id, product.images, product.updatedAt)
  return {
    title: product.seoTitle || product.title,
    description: product.seoDesc || product.description?.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description?.slice(0, 200),
      images: rawImages[0] ? [{ url: rawImages[0], width: 800, height: 800, alt: product.title }] : [],
    },
  }
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ProductDetailPage({ params }: Props) {
  noStore()

  const product = await prisma.product.findFirst({
    where: {
      OR: [{ slug: params.slug }, { id: params.slug }],
      isActive: true,
      category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'] },
    },
    include: { reviews: { orderBy: { createdAt: 'desc' } } },
  })

  if (!product) notFound()

  const related = await prisma.product.findMany({
    where: { category: product.category, isActive: true, id: { not: product.id } },
    take: 4,
    orderBy: { isBestseller: 'desc' },
  })

  const serialized = {
    ...product,
    images: sanitizeProductImages(product.id, product.images, product.updatedAt),
    specs: parseJSON(product.specs, {}),
    variants: sanitizeProductVariants(product.id, product.variants, product.updatedAt),
    tags: parseJSON(product.tags, []),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    reviews: product.reviews.map(r => ({
      id: r.id,
      name: r.name,
      rating: r.rating,
      comment: r.comment,
      verified: r.verified,
      createdAt: r.createdAt.toISOString(),
    })),
  }

  const relatedParsed = related.map(p => ({
    ...p,
    images: sanitizeProductImages(p.id, p.images, p.updatedAt),
    specs: parseJSON(p.specs, {}),
    variants: sanitizeProductVariants(p.id, p.variants, p.updatedAt),
    tags: parseJSON(p.tags, []),
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  }))

  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')

  // JSON-LD Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.description,
    image: serialized.images,
    sku: product.sku,
    brand: { '@type': 'Brand', name: 'DRS TRADERS' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: `${appUrl}/products/${product.slug}`,
      seller: { '@type': 'Organization', name: 'DRS TRADERS' },
    },
    aggregateRating: product.reviewCount > 0 ? {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
    } : undefined,
  }

  return (
    <>
      <Header />
      <main className="min-h-screen">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
        <Suspense
          fallback={
            <div className="max-w-7xl mx-auto px-4 py-20 flex items-center justify-center">
              <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
            </div>
          }
        >
          <ProductDetail product={serialized as any} related={relatedParsed as any} />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
