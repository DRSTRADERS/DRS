/**
 * DRS TRADERS — Central E-Commerce Store Configurations
 * Based in Salem, Tamil Nadu — Pure Silk & Designer Saree Boutique
 */

export interface SubCategoryConfig {
  id: string
  name: string
  slug: string
  icon: string
  desc: string
  searchTerms: string[]
}

export interface CategoryConfig {
  id: 'clothes' | 'coconut_products'
  name: string
  slug: string
  icon: string
  badge: string
  theme: 'clothes' | 'coconut'
  colorClass: string
  subcategories: SubCategoryConfig[]
}

export const SAREE_COLLECTIONS: SubCategoryConfig[] = [
  {
    id: 'kanchipuram',
    name: 'Kanchipuram Silk',
    slug: 'kanchipuram',
    icon: '',
    desc: 'Royal Kanchivaram & Kanchi Cotton Zari Border Bridal Sarees',
    searchTerms: ['kanchipuram', 'kanchivaram', 'kanchi cotton', 'kanchi cotton saree', 'party', 'bridal', 'zari', 'salem', 'elampillai', 'illampillai', 'ellampillai'],
  },
  {
    id: 'banarasi',
    name: 'Banarasi Silk',
    slug: 'banarasi',
    icon: '',
    desc: 'Banarasi Botty, Semi-Katan & Rich Woven Festive Sarees',
    searchTerms: ['banarasi', 'banarasi saree', 'katan', 'botty', 'brocade', 'festive', 'sarres'],
  },
  {
    id: 'kubera-pattu',
    name: 'Kubera Pattu',
    slug: 'kubera-pattu',
    icon: '',
    desc: 'Lush Soft-Silk Kubera Pattu Sarees with Temple Borders',
    searchTerms: ['kubera', 'pattu', 'silk', 'temple', 'wedding', 'elampillai', 'illampillai', 'ellampillai', 'elampillai pattu', 'soft silk'],
  },
  {
    id: 'linen-cotton',
    name: 'Linen & Cotton',
    slug: 'linen-cotton',
    icon: '',
    desc: 'Breathable Salem Linen, Kanchi Cotton & Kalyani Cotton Drapes',
    searchTerms: ['linen', 'cotton', 'linen cotton saree', 'kanchi cotton', 'kalyani cotton', 'kalyani', 'daily', 'office', 'salem', 'salem saree', 'sarres'],
  },
]

export const STORE_CATEGORIES: Record<'clothes' | 'coconut_products', CategoryConfig> = {
  clothes: {
    id: 'clothes',
    name: 'Sarees',
    slug: '/sarees',
    icon: '',
    badge: 'Heritage Silk & Designer Boutique',
    theme: 'clothes',
    colorClass: 'from-purple-950 via-fuchsia-900 to-amber-900',
    subcategories: SAREE_COLLECTIONS,
  },
  coconut_products: {
    id: 'coconut_products',
    name: 'Sarees',
    slug: '/sarees',
    icon: '',
    badge: 'Deprecated',
    theme: 'clothes',
    colorClass: 'from-purple-950 via-fuchsia-900 to-amber-900',
    subcategories: [],
  },
}

export const CLOTHES_SUBCATEGORIES = SAREE_COLLECTIONS
export const COCONUT_SUBCATEGORIES: SubCategoryConfig[] = []

export const META_PIXEL_ID = '2097969587749730'
export const STORE_PHONE = '+91 6374966736'
export const STORE_WHATSAPP = '916374966736'
export const STORE_EMAIL = 'drstraders07@gmail.com'
export const STORE_LOCATION = 'Salem, Tamil Nadu, India'
export const STORE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in'

/**
 * Normalizes any variation of clothes subcategory (e.g. "silk", "cotton", "Saree", "shirts")
 * into the standardized canonical slug: 'shirt' | 'saree' | 'pant' | 'vesti' | ''
 */
export function normalizeClothesSubcategory(raw?: string | string[]): string {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s) return ''
  if (['shirt', 'shirts'].includes(s) || s.includes('shirt')) return 'shirt'
  if (['pant', 'pants', 'trouser', 'trousers', 'chino', 'chinos'].some(k => s === k || s.includes(k))) return 'pant'
  if (['vesti', 'vestis', 'veshti', 'veshtis', 'dhoti', 'dhotis'].some(k => s === k || s.includes(k))) return 'vesti'
  if (
    [
      'saree',
      'sarees',
      'sarres',
      'silk',
      'cotton',
      'designer',
      'pattu',
      'linen',
      'wedding',
      'silk-saree',
      'cotton-saree',
      'pattu-saree',
      'kanchipuram',
      'kanchi-cotton',
      'kalyani-cotton',
      'banarasi',
      'elampillai',
      'illampillai',
      'ellampillai',
    ].includes(s) ||
    s.includes('saree') ||
    s.includes('pattu')
  ) {
    return 'saree'
  }
  return s
}

/**
 * Normalizes any variation of coconut products subcategory (e.g. "5kg", "brick", "Cocopeat Bricks", "oil")
 * into the standardized canonical slug: 'cocopeat-bricks' | 'cocopeat-powder' | 'coconut' | 'coconut-oil' | 'coconut-scrubber' | ''
 */
export function normalizeCoconutSubcategory(raw?: string | string[]): string {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s) return ''

  // 1. Powder check FIRST so that 'cocopeat-powder' is never hijacked by generic 'cocopeat'
  if (['cocopeat-powder', 'powder', 'loose-cocopeat', 'growing-medium'].some(k => s === k || s.includes(k) || s.includes('powder'))) {
    return 'cocopeat-powder'
  }

  // 2. Oil check
  if (['coconut-oil', 'oil', 'cold-pressed', 'virgin-coconut-oil'].some(k => s === k || s.includes(k) || s.includes('oil'))) {
    return 'coconut-oil'
  }

  // 3. Scrubber check
  if (['coconut-scrubber', 'scrubber', 'scrubbers', 'scrub', 'coir', 'brush'].some(k => s === k || s.includes(k) || s.includes('scrub') || s.includes('coir'))) {
    return 'coconut-scrubber'
  }

  // 4. Bricks check (5kg, 10kg, 20kg, bulk, brick, block, cocopeat)
  if (
    ['cocopeat-bricks', 'cocopeat-brick', 'brick', 'bricks', 'block', 'blocks', '5kg', '10kg', '20kg', 'bulk', 'cocopeat', 'cocopeat-block'].some(
      (k) => s === k || s.includes(k)
    )
  ) {
    return 'cocopeat-bricks'
  }

  // 5. Raw Coconut check
  if (['coconut', 'raw-coconut', 'fresh-coconut', 'coconuts', 'pooja-coconut'].some((k) => s === k || s.includes(k))) {
    return 'coconut'
  }

  return s
}

/**
 * Returns a clean, human-readable display label for any subcategory string or slug
 */
export function formatSubcategoryName(sub?: string | null, _category?: string | null): string {
  if (!sub) return 'Pure Saree'
  const lower = sub.toLowerCase().trim()
  if (lower === 'kanchipuram') return 'Kanchipuram Silk'
  if (lower === 'banarasi') return 'Banarasi Silk'
  if (lower === 'kubera-pattu') return 'Kubera Pattu'
  if (lower === 'linen-cotton') return 'Linen & Cotton'
  const slug = normalizeClothesSubcategory(sub)
  if (slug === 'saree') return 'Silk & Designer Saree'
  if (slug === 'shirt') return 'Shirt'
  if (slug === 'pant') return 'Pant'
  if (slug === 'vesti') return 'Vesti'
  return sub
}

export function normalizeSareeCollection(raw?: string | string[]): string {
  const val = Array.isArray(raw) ? raw[0] : raw
  const s = (val || '').toLowerCase().trim().replace(/_/g, '-').replace(/\s+/g, '-')
  if (!s || s === 'all' || s === 'saree' || s === 'sarees' || s === 'clothes') return ''
  if (s.includes('kanchi') || s.includes('party')) return 'kanchipuram'
  if (s.includes('banaras') || s.includes('katan') || s.includes('botty')) return 'banarasi'
  if (s.includes('kubera') || s.includes('pattu')) return 'kubera-pattu'
  if (s.includes('linen') || s.includes('cotton')) return 'linen-cotton'
  return s
}

export function getSareeCollectionSlug(product: {
  title?: string | null
  subcategory?: string | null
  tags?: any
  description?: string | null
}): string {
  const sub = safeString(product?.subcategory).trim()
  if (sub && !['saree', 'sarees', 'clothes', 'cloth'].includes(sub)) {
    const normSub = normalizeSareeCollection(sub)
    if (normSub) return normSub
  }

  const primary = `${safeString(product?.title)} ${safeString(product?.tags)}`
  if (/kanchi|party\s*wear/i.test(primary)) return 'kanchipuram'
  if (/kubera|pattu/i.test(primary)) return 'kubera-pattu'
  if (/banaras|katan|botty/i.test(primary)) return 'banarasi'
  if (/linen|cotton/i.test(primary)) return 'linen-cotton'

  const desc = safeString(product?.description)
  if (/kanchi/i.test(desc)) return 'kanchipuram'
  if (/kubera|pattu/i.test(desc)) return 'kubera-pattu'
  if (/banaras|katan/i.test(desc)) return 'banarasi'
  if (/linen|cotton/i.test(desc)) return 'linen-cotton'
  return ''
}

export function getSareeDisplayLabel(product: {
  title?: string | null
  subcategory?: string | null
  tags?: any
  description?: string | null
}): string {
  const slug = getSareeCollectionSlug(product)
  if (slug === 'kanchipuram') return 'Kanchipuram Silk'
  if (slug === 'banarasi') return 'Banarasi Silk'
  if (slug === 'kubera-pattu') return 'Kubera Pattu'
  if (slug === 'linen-cotton') return 'Linen & Cotton'
  return formatSubcategoryName(product?.subcategory, 'saree')
}

export function matchesSareeCollection(
  product: { title?: string | null; subcategory?: string | null; description?: string | null; tags?: any },
  collection: string
): boolean {
  const norm = normalizeSareeCollection(collection)
  if (!norm) return true
  const detected = getSareeCollectionSlug(product)
  if (detected) return detected === norm
  const sub = safeString(product?.subcategory)
  return sub.includes(norm)
}

function safeString(val: any): string {
  if (Array.isArray(val)) return val.join(' ').toLowerCase()
  if (typeof val === 'string') return val.toLowerCase()
  return ''
}

/**
 * Deterministically classifies any clothes product into one of the 4 canonical slugs:
 * 'shirt' | 'saree' | 'pant' | 'vesti'
 */
export function getCanonicalClothesSubcategory(product: {
  category?: string | null
  subcategory?: string | null
  title?: string | null
  tags?: any
}): 'shirt' | 'saree' | 'pant' | 'vesti' {
  const sub = safeString(product?.subcategory).trim()
  const title = safeString(product?.title)
  const tags = safeString(product?.tags)

  // 1. Direct subcategory check
  if (sub) {
    if (sub.includes('shirt')) return 'shirt'
    if (['pant', 'trouser', 'chino'].some(k => sub.includes(k))) return 'pant'
    if (['vesti', 'veshti', 'dhoti'].some(k => sub.includes(k))) return 'vesti'
    if (['saree', 'silk', 'pattu', 'cotton', 'designer', 'linen', 'kanchipuram', 'banarasi'].some(k => sub.includes(k))) return 'saree'
  }

  // 2. Title & tags check (using word boundaries to avoid matching "elephant" as "pant")
  if (/\b(shirts?)\b/i.test(title) || tags.includes('shirt')) return 'shirt'
  if (/\b(pants?|trousers?|chinos?)\b/i.test(title) || tags.includes('pant')) return 'pant'
  if (/\b(vestis?|veshtis?|dhotis?)\b/i.test(title) || tags.includes('vesti') || tags.includes('dhoti')) return 'vesti'
  
  // Default for clothes
  return 'saree'
}

/**
 * Deterministically classifies any coconut product into one of the 5 canonical slugs:
 * 'cocopeat-bricks' | 'cocopeat-powder' | 'coconut' | 'coconut-oil' | 'coconut-scrubber'
 */
export function getCanonicalCoconutSubcategory(product: {
  category?: string | null
  subcategory?: string | null
  title?: string | null
  tags?: any
}): 'cocopeat-bricks' | 'cocopeat-powder' | 'coconut' | 'coconut-oil' | 'coconut-scrubber' {
  const sub = safeString(product?.subcategory).trim()
  const title = safeString(product?.title)
  const tags = safeString(product?.tags)

  // 1. Direct subcategory check
  if (sub) {
    if (['powder', 'loose'].some(k => sub.includes(k))) return 'cocopeat-powder'
    if (sub.includes('oil')) return 'coconut-oil'
    if (['scrub', 'coir', 'brush'].some(k => sub.includes(k))) return 'coconut-scrubber'
    if (['brick', 'block', '5kg', '10kg', '20kg', 'bulk'].some(k => sub.includes(k))) return 'cocopeat-bricks'
    if (sub === 'coconut' || sub === 'raw-coconut' || sub === 'fresh-coconut' || sub === 'raw coconut') return 'coconut'
    if (sub.includes('cocopeat')) return 'cocopeat-bricks'
  }

  // 2. Title & tags check
  if (/\b(powders?|loose)\b/i.test(title) || tags.includes('powder')) return 'cocopeat-powder'
  if (/\b(oils?|chekku|virgin\s+oil)\b/i.test(title) || tags.includes('oil')) return 'coconut-oil'
  if (/\b(scrubbers?|scrubs?|coir\s+scrub|brushes?)\b/i.test(title) || tags.includes('scrub') || tags.includes('coir')) return 'coconut-scrubber'
  if (/\b(bricks?|blocks?|5kg|10kg|20kg|bulk)\b/i.test(title)) return 'cocopeat-bricks'
  if (/\b(coconuts?)\b/i.test(title) && !title.includes('oil') && !title.includes('peat') && !title.includes('scrub')) return 'coconut'

  // Default for coconut products
  return 'cocopeat-bricks'
}
