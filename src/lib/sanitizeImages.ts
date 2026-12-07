/**
 * Image URL Sanitizer & Performance Optimizer
 *
 * Maps base64 data URIs stored in PostgreSQL to lightweight, versioned
 * /api/images/... endpoints so HTML/RSC payloads stay small while updates
 * from the Admin Console take effect immediately on the storefront.
 */

import { parseJSON } from './utils'

function getVersionSuffix(updatedAt?: Date | string | null): string {
  if (!updatedAt) return ''
  const ms = new Date(updatedAt).getTime()
  return Number.isFinite(ms) && ms > 0 ? `?v=${ms}` : ''
}

export function sanitizeBannerImage(banner: {
  id: string
  image?: string | null
  type?: string
  updatedAt?: Date | string | null
}): string {
  const img = banner.image || ''
  if (!img || img.toLowerCase().includes('coco')) return '/saree-banner.jpg'

  // If already a regular relative or HTTP URL, use directly
  if (img.startsWith('/') || img.startsWith('http://') || img.startsWith('https://')) {
    return img
  }

  // Serve base64 data URI through versioned /api/images/banner/[id] endpoint
  if (img.startsWith('data:image')) {
    return `/api/images/banner/${banner.id}${getVersionSuffix(banner.updatedAt)}`
  }

  return img
}

export function sanitizeProductImages(
  productId: string,
  images: any = [],
  updatedAt?: Date | string | null
): string[] {
  const rawList = Array.isArray(images) ? images : parseJSON<string[]>(images, [])
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return ['/images/placeholder.jpg']
  }

  const version = getVersionSuffix(updatedAt)
  return rawList.map((img, idx) => {
    if (!img || typeof img !== 'string') return '/images/placeholder.jpg'

    // If it's a base64 string, serve through versioned image API endpoint
    if (img.startsWith('data:image')) {
      return `/api/images/product/${productId}/${idx}${version}`
    }

    return img
  })
}

export function sanitizeProductVariants(
  productId: string,
  variants: any,
  updatedAt?: Date | string | null
): any[] {
  const rawVariants = Array.isArray(variants) ? variants : parseJSON<any[]>(variants, [])
  if (!Array.isArray(rawVariants)) return []

  const version = getVersionSuffix(updatedAt)
  return rawVariants.map((v, vIdx) => {
    let vImages = v.images
    if (Array.isArray(vImages)) {
      vImages = vImages.map((img: string, idx: number) => {
        if (typeof img === 'string' && img.startsWith('data:image')) {
          return `/api/images/product/${productId}/v-${vIdx}-${idx}${version}`
        }
        return img
      })
    } else if (typeof v.image === 'string' && v.image.startsWith('data:image')) {
      vImages = [`/api/images/product/${productId}/v-${vIdx}-0${version}`]
    }

    return {
      ...v,
      images: vImages,
      image:
        Array.isArray(vImages) && vImages.length > 0
          ? vImages[0]
          : typeof v.image === 'string' && v.image.startsWith('data:image')
          ? `/api/images/product/${productId}/v-${vIdx}-0${version}`
          : v.image,
    }
  })
}
