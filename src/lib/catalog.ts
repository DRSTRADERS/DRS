import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { parseJSON } from '@/lib/utils'
import { sanitizeProductImages, sanitizeProductVariants } from '@/lib/sanitizeImages'
import { getSareeCollectionSlug } from '@/lib/constants'

export function expandProductVariants(items: any[]) {
  const expanded: any[] = []
  for (const p of items) {
    expanded.push({ ...p, variants: [] })
    if (Array.isArray(p.variants) && p.variants.length > 0) {
      for (const v of p.variants) {
        if (!v) continue
        const variantName = v.label || v.color || v.packSize || 'Option'
        const vPrice = Number(v.price)
        const vMrp = Number(v.mrp)
        expanded.push({
          ...p,
          title: `${p.title} - ${variantName}`,
          price: Number.isFinite(vPrice) && vPrice > 0 ? vPrice : p.price,
          mrp: Number.isFinite(vMrp) && vMrp > 0 ? vMrp : p.mrp,
          stock: v.stock !== undefined && v.stock !== null && v.stock !== '' ? Number(v.stock) : p.stock,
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

let lastKnownActiveSarees: any[] = []

export async function fetchSanitizedActiveSarees(options: { releaseAfter?: boolean } = {}) {
  const { releaseAfter = true } = options
  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        category: {
          notIn: ['coconut_products', 'cocopeat', 'coconut', 'Coconut Products', 'Cocopeat', 'Coconut', 'COCONUT'],
        },
      },
      orderBy: [{ isBestseller: 'desc' }, { createdAt: 'desc' }],
    })
    const mapped = products.map((p) => ({
      ...p,
      images: sanitizeProductImages(p.id, p.images, p.updatedAt),
      specs: parseJSON(p.specs, {}),
      variants: sanitizeProductVariants(p.id, p.variants, p.updatedAt),
      tags: parseJSON(p.tags, []),
      createdAt: p.createdAt.toISOString(),
      updatedAt: p.updatedAt.toISOString(),
    }))
    if (mapped.length > 0) {
      lastKnownActiveSarees = mapped
    }
    return mapped
  } catch (err) {
    console.error('fetchSanitizedActiveSarees fallback triggered:', err)
    return lastKnownActiveSarees
  } finally {
    if (releaseAfter) {
      await releaseIdlePrisma()
    }
  }
}

export function prioritizeCollections(products: any[], preferredSlugs: string[]) {
  if (!preferredSlugs.length) return products
  return [...products].sort((a, b) => {
    const aSlug = getSareeCollectionSlug(a)
    const bSlug = getSareeCollectionSlug(b)
    const aIdx = preferredSlugs.indexOf(aSlug)
    const bIdx = preferredSlugs.indexOf(bSlug)
    const aScore = aIdx === -1 ? 99 : aIdx
    const bScore = bIdx === -1 ? 99 : bIdx
    return aScore - bScore
  })
}
