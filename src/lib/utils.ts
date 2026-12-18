export function cn(...inputs: (string | undefined | null | false)[]) {
  return inputs.filter(Boolean).join(' ')
}

export function formatPrice(price: number): string {
  const safe = typeof price === 'number' && !isNaN(price) ? price : 0
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe)
}

export function generateOrderId(): string {
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `DRS-${timestamp}-${random}`
}

export function getDeliveryEstimate(days: string = '5-7'): string {
  const parts = (days || '5-7').split('-').map(Number)
  const minDays = isNaN(parts[0]) ? 5 : parts[0]
  const maxDays = isNaN(parts[1]) ? 7 : parts[1]
  const minDate = new Date()
  minDate.setDate(minDate.getDate() + (minDays || 5))
  const maxDate = new Date()
  maxDate.setDate(maxDate.getDate() + (maxDays || 7))
  const options: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' }
  return `${minDate.toLocaleDateString('en-IN', options)} - ${maxDate.toLocaleDateString('en-IN', options)}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

export function getImageUrl(image: string): string {
  if (!image) return 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80' // default placeholder
  if (image.startsWith('http') || image.startsWith('data:')) return image
  if (image.startsWith('/')) return image
  return `/uploads/${image}`
}

export function parseJSON<T>(str: any, fallback: T): T {
  if (!str) return fallback
  if (typeof str !== 'string') return str as T
  try {
    return JSON.parse(str) as T
  } catch {
    return fallback
  }
}

export function getDiscountPercent(price: number, mrp: number): number {
  if (!mrp || mrp <= price) return 0
  return Math.round(((mrp - price) / mrp) * 100)
}

function isMediaOrHugeToken(val: unknown): boolean {
  if (typeof val !== 'string') return false
  const s = val.trim()
  if (!s) return true
  if (s.startsWith('data:image') || s.startsWith('http://') || s.startsWith('https://') || s.startsWith('/api/images/')) {
    return true
  }
  if (s.length > 140 && /^[A-Za-z0-9+/=_-]+$/.test(s.slice(0, 64))) {
    return true
  }
  return false
}

export function formatVariantSummary(variant: unknown): string {
  if (!variant) return ''
  let obj: any = variant
  if (typeof variant === 'string') {
    const trimmed = variant.trim()
    if (!trimmed || isMediaOrHugeToken(trimmed)) return ''
    try {
      obj = JSON.parse(trimmed)
    } catch {
      return trimmed.slice(0, 120)
    }
  }
  if (!obj || typeof obj !== 'object') return ''
  if (Array.isArray(obj)) return ''

  const primary = obj.label || [obj.color, obj.packSize, obj.weight].filter((v) => typeof v === 'string' && !isMediaOrHugeToken(v)).join(' · ')
  if (typeof primary === 'string' && primary.trim() && !isMediaOrHugeToken(primary)) {
    const fabric = typeof obj.fabric === 'string' && obj.fabric.trim() && !primary.toLowerCase().includes(obj.fabric.trim().toLowerCase()) && !isMediaOrHugeToken(obj.fabric)
      ? ` · ${obj.fabric.trim()}`
      : ''
    return `${primary.trim()}${fabric}`
  }

  const ignoredKeys = new Set(['image', 'images', 'price', 'mrp', 'stock', 'isBase', 'sku'])
  const parts = Object.entries(obj)
    .filter(([k, v]) => !ignoredKeys.has(k) && (typeof v === 'string' || typeof v === 'number') && !isMediaOrHugeToken(String(v)))
    .map(([, v]) => String(v).trim())
    .filter(Boolean)
  return parts.join(' · ').slice(0, 120)
}

export function sanitizeOrderVariantForStorage(variant: unknown): string | null {
  if (!variant) return null
  if (typeof variant === 'string') {
    const label = formatVariantSummary(variant)
    return label ? JSON.stringify({ label }) : null
  }
  if (typeof variant !== 'object' || Array.isArray(variant)) return null
  const v = variant as Record<string, any>
  const compact: Record<string, string> = {}
  for (const key of ['label', 'color', 'fabric', 'packSize', 'weight']) {
    if (typeof v[key] === 'string' && v[key].trim() && !isMediaOrHugeToken(v[key])) {
      compact[key] = v[key].trim().slice(0, 80)
    }
  }
  if (Object.keys(compact).length === 0) {
    const fallback = formatVariantSummary(v)
    return fallback ? JSON.stringify({ label: fallback }) : null
  }
  return JSON.stringify(compact)
}
