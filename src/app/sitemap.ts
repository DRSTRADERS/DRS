import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')

  let products: any[] = []
  try {
    products = await prisma.product.findMany({
      where: {
        isActive: true,
        category: { notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut'] },
      },
      select: { slug: true, updatedAt: true },
    })
  } catch (err) {
    console.warn('Sitemap: Failed to query products from DB during prerendering, skipping dynamic routes', err)
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${appUrl}/sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${appUrl}/salem-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${appUrl}/elampillai-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${appUrl}/banarasi-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${appUrl}/linen-cotton-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${appUrl}/kanchi-cotton-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${appUrl}/kalyani-cotton-sarees`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.9 },
    { url: `${appUrl}/about`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${appUrl}/contact`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${appUrl}/track-order`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${appUrl}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${appUrl}/policies/shipping`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/returns`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/terms`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
  ]

  const sareeCollections = ['kanchipuram', 'banarasi', 'kubera-pattu', 'linen-cotton', 'party-wear']
  const sareeRoutes: MetadataRoute.Sitemap = sareeCollections.map(slug => ({
    url: `${appUrl}/sarees?collection=${slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.85,
  }))

  const productRoutes: MetadataRoute.Sitemap = products.map(p => ({
    url: `${appUrl}/products/${p.slug}`,
    lastModified: p.updatedAt || new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  return [...staticRoutes, ...sareeRoutes, ...productRoutes]
}
