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
    icon: '👗',
    badge: 'Fashion & Heritage Textiles',
    theme: 'clothes',
    colorClass: 'from-purple-900 via-pink-900 to-amber-900',
    subcategories: [
      {
        id: 'shirt',
        name: 'Shirt',
        slug: 'shirt',
        icon: '👔',
        desc: 'Premium Casual, Formal & Handloom Shirts',
        searchTerms: ['shirt', 'cotton shirt', 'formal shirt', 'casual shirt', 'linen shirt'],
      },
      {
        id: 'saree',
        name: 'Saree',
        slug: 'saree',
        icon: '✨',
        desc: 'Authentic Pure Silk, Cotton, Pattu & Designer Sarees',
        searchTerms: ['saree', 'silk', 'kanchipuram', 'banarasi', 'cotton saree', 'pattu', 'designer saree'],
      },
      {
        id: 'pant',
        name: 'Pant',
        slug: 'pant',
        icon: '👖',
        desc: 'Tailored Cotton, Linen & Daily Wear Pants',
        searchTerms: ['pant', 'trousers', 'cotton pant', 'chinos', 'linen pant'],
      },
      {
        id: 'vesti',
        name: 'Vesti',
        slug: 'vesti',
        icon: '🥻',
        desc: 'Traditional Salem Pure Cotton & Silk Dhotis / Vestis',
        searchTerms: ['vesti', 'veshti', 'dhoti', 'traditional vesti', 'pattu vesti', 'cotton dhoti'],
      },
    ],
  },
  coconut_products: {
    id: 'coconut_products',
    name: 'Coconut Products',
    slug: '/coconut-products',
    icon: '🥥',
    badge: '100% Natural & Organic',
    theme: 'coconut',
    colorClass: 'from-emerald-950 via-green-900 to-stone-900',
    subcategories: [
      {
        id: 'cocopeat-bricks',
        name: 'Cocopeat Bricks',
        slug: 'cocopeat-bricks',
        icon: '🧱',
        desc: 'Expanding 5kg, 10kg & 20kg Triple-Washed Blocks',
        searchTerms: ['cocopeat bricks', 'brick', '5kg', '10kg', '20kg', 'block', 'compressed block'],
      },
      {
        id: 'cocopeat-powder',
        name: 'Cocopeat Powder',
        slug: 'cocopeat-powder',
        icon: '🌱',
        desc: 'Ready-to-Use Fine De-fibred Growing Medium & Soil Booster',
        searchTerms: ['cocopeat powder', 'powder', 'loose cocopeat', 'potted soil', 'soil amendment'],
      },
      {
        id: 'coconut',
        name: 'Coconut',
        slug: 'coconut',
        icon: '🥥',
        desc: 'Farm-Fresh Harvested Salem Natural Coconuts',
        searchTerms: ['coconut', 'raw coconut', 'fresh coconut', 'mature coconut', 'pooja coconut'],
      },
      {
        id: 'coconut-oil',
        name: 'Coconut Oil',
        slug: 'coconut-oil',
        icon: '🪔',
        desc: 'Pure Cold Pressed Wood-Chekku Virgin Coconut Oil',
        searchTerms: ['coconut oil', 'cold pressed', 'chekku oil', 'virgin coconut oil', 'hair oil'],
      },
      {
        id: 'coconut-scrubber',
        name: 'Coconut Scrubber',
        slug: 'coconut-scrubber',
        icon: '🧽',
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
