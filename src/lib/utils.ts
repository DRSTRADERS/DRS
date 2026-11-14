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
