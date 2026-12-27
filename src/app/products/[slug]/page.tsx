import { Suspense } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ProductDetail from '@/components/product/ProductDetail'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { notFound, redirect } from 'next/navigation'
import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'

interface Props {
  params: { slug: string }
}

const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: params.slug }, { id: params.slug }],
        isActive: true,
      },
    })
    if (!product) return { title: 'Product Not Found' }

    const rawImages = sanitizeProductImages(product.id, product.images, product.updatedAt)
    const parsedTags = parseJSON<string[]>(product.tags, [])
    const fallbackTitle = `${product.title} — Salem & Elampillai Silk Saree Online`
    const fallbackDesc = `${product.description?.slice(0, 115) || product.title}. Shop authentic Salem & Elampillai sarees online at DRS TRADERS with pan-India delivery & COD.`
    const canonicalUrl = `${APP_URL}/products/${product.slug}`

    return {
      title: product.seoTitle || fallbackTitle,
      description: product.seoDesc || fallbackDesc.slice(0, 160),
      keywords: Array.from(
        new Set([
          ...parsedTags,
          'saree',
          'salem saree',
          'elampillai saree',
          'elampillai pattu saree',
          product.title,
          product.subcategory || 'silk saree',
          'DRS TRADERS',
        ])
      ),
      alternates: { canonical: canonicalUrl },
      openGraph: {
        title: product.seoTitle || product.title,
        description: product.seoDesc || product.description?.slice(0, 200),
        url: canonicalUrl,
        images: rawImages[0] ? [{ url: rawImages[0], width: 800, height: 800, alt: `${product.title} — Salem & Elampillai Saree` }] : [],
      },
    }
  } catch {
    return { title: 'DRS TRADERS — Salem & Elampillai Silk Sarees' }
  } finally {
    await releaseIdlePrisma()
  }
}

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function ProductDetailPage({ params }: Props) {
  noStore()

  let product: any = null
  let related: any[] = []
  try {
    product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: params.slug }, { id: params.slug }],
        isActive: true,
        category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'] },
      },
      include: { reviews: { orderBy: { createdAt: 'desc' } } },
    })

    if (product) {
      related = await prisma.product.findMany({
        where: { category: product.category, isActive: true, id: { not: product.id } },
        take: 4,
        orderBy: { isBestseller: 'desc' },
      })
    }
  } finally {
    await releaseIdlePrisma()
  }

  if (!product) notFound()

  const serialized = {
    ...product,
    images: sanitizeProductImages(product.id, product.images, product.updatedAt),
    specs: parseJSON(product.specs, {}),
    variants: sanitizeProductVariants(product.id, product.variants, product.updatedAt),
    tags: parseJSON(product.tags, []),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
    reviews: product.reviews.map((r: any) => ({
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

  const productUrl = `${APP_URL}/products/${product.slug}`
  const specsObj = serialized.specs as Record<string, string>
  const material = specsObj?.Fabric || specsObj?.fabric || specsObj?.Material || specsObj?.material
  const color = specsObj?.Color || specsObj?.color

  const breadcrumbLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${APP_URL}/` },
      { '@type': 'ListItem', position: 2, name: 'Salem & Elampillai Sarees', item: `${APP_URL}/sarees` },
      { '@type': 'ListItem', position: 3, name: product.title, item: productUrl },
    ],
  }

  // JSON-LD Schema
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.title,
    description: product.seoDesc || product.description,
    image: serialized.images,
    sku: product.sku,
    category: product.subcategory || 'Silk Sarees',
    ...(material ? { material } : {}),
    ...(color ? { color } : {}),
    brand: { '@type': 'Brand', name: 'DRS TRADERS' },
    offers: {
      '@type': 'Offer',
      price: product.price,
      priceCurrency: 'INR',
      itemCondition: 'https://schema.org/NewCondition',
      availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      url: productUrl,
      seller: { '@type': 'Organization', name: 'DRS TRADERS', url: APP_URL },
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
      <main className="min-h-screen relative z-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }} />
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
