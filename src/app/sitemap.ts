import { MetadataRoute } from 'next'
import { prisma } from '@/lib/prisma'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')

  let products: any[] = []
  try {
    products = await prisma.product.findMany({
      where: { isActive: true },
      select: { slug: true, updatedAt: true },
    })
  } catch (err) {
    console.warn('Sitemap: Failed to query products from DB during prerendering, skipping dynamic routes', err)
  }

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${appUrl}/`, lastModified: new Date(), changeFrequency: 'daily', priority: 1.0 },
    { url: `${appUrl}/clothes`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${appUrl}/coconut-products`, lastModified: new Date(), changeFrequency: 'daily', priority: 0.95 },
    { url: `${appUrl}/about`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${appUrl}/contact`, lastModified: new Date(), changeFrequency: 'weekly', priority: 0.8 },
    { url: `${appUrl}/track-order`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${appUrl}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.6 },
    { url: `${appUrl}/policies/shipping`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/returns`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/privacy`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${appUrl}/policies/terms`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
  ]

  // Subcategory URLs for fast indexing
  const clothesSubcategories = ['shirt', 'saree', 'pant', 'vesti']
  const clothesSubRoutes: MetadataRoute.Sitemap = clothesSubcategories.map(slug => ({
    url: `${appUrl}/clothes?subcategory=${slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.85,
  }))

  const coconutSubcategories = ['cocopeat-bricks', 'cocopeat-powder', 'coconut', 'coconut-oil', 'coconut-scrubber']
  const coconutSubRoutes: MetadataRoute.Sitemap = coconutSubcategories.map(slug => ({
    url: `${appUrl}/coconut-products?subcategory=${slug}`,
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

  return [...staticRoutes, ...clothesSubRoutes, ...coconutSubRoutes, ...productRoutes]
}
