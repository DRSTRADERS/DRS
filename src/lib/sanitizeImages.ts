/**
 * Image URL Sanitizer & Performance Optimizer
 * 
 * Prevents embedding multi-megabyte base64 strings into the HTML DOM and Next.js Flight payload,
 * which was inflating page download size from ~100KB to 10.3MB.
 * Instead, base64 strings are mapped to lightweight, CDN-cached endpoints or static assets.
 */

import { parseJSON } from './utils'

export function sanitizeBannerImage(banner: { id: string; image?: string | null; type?: string }): string {
  const img = banner.image || ''
  if (!img) return '/saree-banner.jpg'

  // If already a regular relative or HTTP URL, use directly
  if (img.startsWith('/') || img.startsWith('http://') || img.startsWith('https://')) {
    return img
  }

  // If it's a base64 data URI
  if (img.startsWith('data:image')) {
    // If it's the hero banner or any large hero banner data URI, serve the optimized static file
    if (banner.id === 'cmvffs4v20000rqc1kocbfiln' || banner.type === 'hero' || img.length > 500000) {
      return '/images/hero-banner.jpg'
    }
    return `/api/images/banner/${banner.id}`
  }

  return img
}

export function sanitizeProductImages(productId: string, images: any = []): string[] {
  const rawList = Array.isArray(images) ? images : parseJSON<string[]>(images, [])
  if (!Array.isArray(rawList) || rawList.length === 0) {
    return ['/images/placeholder.jpg']
  }

  return rawList.map((img, idx) => {
    if (!img || typeof img !== 'string') return '/images/placeholder.jpg'

    // If it's a base64 string, serve through fast cached image API endpoint
    if (img.startsWith('data:image')) {
      return `/api/images/product/${productId}/${idx}`
    }

    return img
  })
}

export function sanitizeProductVariants(productId: string, variants: any): any[] {
  const rawVariants = Array.isArray(variants) ? variants : parseJSON<any[]>(variants, [])
  if (!Array.isArray(rawVariants)) return []

  return rawVariants.map((v, vIdx) => {
    let vImages = v.images
    if (Array.isArray(vImages)) {
      vImages = vImages.map((img: string, idx: number) => {
        if (typeof img === 'string' && img.startsWith('data:image')) {
          return `/api/images/product/${productId}/v-${vIdx}-${idx}`
        }
        return img
      })
    } else if (typeof v.image === 'string' && v.image.startsWith('data:image')) {
      vImages = [`/api/images/product/${productId}/v-${vIdx}-0`]
    }

    return {
      ...v,
      images: vImages,
      image: Array.isArray(vImages) && vImages.length > 0 ? vImages[0] : (typeof v.image === 'string' && v.image.startsWith('data:image') ? `/api/images/product/${productId}/v-${vIdx}-0` : v.image)
    }
  })
}
