/**
 * DRS TRADERS — Central E-Commerce Store Configurations
 * Based in Salem, Tamil Nadu
 * 
 * Only Two Primary Categories:
 * 1. Clothes (Shirt, Saree, Pant, Vesti)
 * 2. Coconut Products (Cocopeat Bricks, Cocopeat Powder, Coconut, Coconut Oil, Coconut Scrubber)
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

export const STORE_CATEGORIES: Record<'clothes' | 'coconut_products', CategoryConfig> = {
  clothes: {
    id: 'clothes',
    name: 'Clothes',
    slug: '/clothes',
    icon: '',
    badge: 'Fashion & Heritage Textiles',
    theme: 'clothes',
    colorClass: 'from-purple-900 via-pink-900 to-amber-900',
    subcategories: [
      {
        id: 'shirt',
        name: 'Shirt',
        slug: 'shirt',
        icon: '',
        desc: 'Premium Casual, Formal & Handloom Shirts',
        searchTerms: ['shirt', 'cotton shirt', 'formal shirt', 'casual shirt', 'linen shirt'],
      },
      {
        id: 'saree',
        name: 'Saree',
        slug: 'saree',
        icon: '',
        desc: 'Authentic Pure Silk, Cotton, Pattu & Designer Sarees',
        searchTerms: ['saree', 'silk', 'kanchipuram', 'banarasi', 'cotton saree', 'pattu', 'designer saree'],
      },
      {
        id: 'pant',
        name: 'Pant',
        slug: 'pant',
        icon: '',
        desc: 'Tailored Cotton, Linen & Daily Wear Pants',
        searchTerms: ['pant', 'trousers', 'cotton pant', 'chinos', 'linen pant'],
      },
      {
        id: 'vesti',
        name: 'Vesti',
        slug: 'vesti',
        icon: '',
        desc: 'Traditional Salem Pure Cotton & Silk Dhotis / Vestis',
        searchTerms: ['vesti', 'veshti', 'dhoti', 'traditional vesti', 'pattu vesti', 'cotton dhoti'],
      },
    ],
  },
  coconut_products: {
    id: 'coconut_products',
    name: 'Coconut Products',
    slug: '/coconut-products',
    icon: '',
    badge: '100% Natural & Organic',
    theme: 'coconut',
    colorClass: 'from-emerald-950 via-green-900 to-stone-900',
    subcategories: [
      {
        id: 'cocopeat-bricks',
        name: 'Cocopeat Bricks',
        slug: 'cocopeat-bricks',
        icon: '',
        desc: 'Expanding 5kg, 10kg & 20kg Triple-Washed Blocks',
        searchTerms: ['cocopeat bricks', 'brick', '5kg', '10kg', '20kg', 'block', 'compressed block'],
      },
      {
        id: 'cocopeat-powder',
        name: 'Cocopeat Powder',
        slug: 'cocopeat-powder',
        icon: '',
        desc: 'Ready-to-Use Fine De-fibred Growing Medium & Soil Booster',
        searchTerms: ['cocopeat powder', 'powder', 'loose cocopeat', 'potted soil', 'soil amendment'],
      },
      {
        id: 'coconut',
        name: 'Coconut',
        slug: 'coconut',
        icon: '',
        desc: 'Farm-Fresh Harvested Salem Natural Coconuts',
        searchTerms: ['coconut', 'raw coconut', 'fresh coconut', 'mature coconut', 'pooja coconut'],
      },
      {
        id: 'coconut-oil',
        name: 'Coconut Oil',
        slug: 'coconut-oil',
        icon: '',
        desc: 'Pure Cold Pressed Wood-Chekku Virgin Coconut Oil',
        searchTerms: ['coconut oil', 'cold pressed', 'chekku oil', 'virgin coconut oil', 'hair oil'],
      },
      {
        id: 'coconut-scrubber',
        name: 'Coconut Scrubber',
        slug: 'coconut-scrubber',
        icon: '',
        desc: '100% Eco-Friendly Biodegradable Coir Scrubbers & Brushes',
        searchTerms: ['coconut scrubber', 'scrubber', 'coir scrubber', 'dish wash', 'eco scrubber'],
      },
    ],
  },
}

export const CLOTHES_SUBCATEGORIES = STORE_CATEGORIES.clothes.subcategories
export const COCONUT_SUBCATEGORIES = STORE_CATEGORIES.coconut_products.subcategories

export const META_PIXEL_ID = '2097969587749730'
export const STORE_PHONE = '+91 6374966736'
export const STORE_WHATSAPP = '916374966736'
export const STORE_EMAIL = 'drstraders07@gmail.com'
export const STORE_LOCATION = 'Salem, Tamil Nadu, India'
export const STORE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'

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
      'banarasi',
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
  if (['cocopeat-powder', 'powder', 'loose-cocopeat', 'growing-medium'].some(k => s === k || s.includes('powder'))) {
    return 'cocopeat-powder'
  }

  // 2. Oil check
  if (['coconut-oil', 'oil', 'cold-pressed', 'virgin-coconut-oil'].some(k => s === k || s.includes('oil'))) {
    return 'coconut-oil'
  }

  // 3. Scrubber check
  if (['coconut-scrubber', 'scrubber', 'scrubbers', 'scrub', 'coir', 'brush'].some(k => s === k || s.includes('scrub') || s.includes('coir'))) {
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
  if (['coconut', 'raw-coconut', 'fresh-coconut', 'coconuts', 'pooja-coconut'].some((k) => s === k || s.includes('coconut'))) {
    return 'coconut'
  }

  return s
}
