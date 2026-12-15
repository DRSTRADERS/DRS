import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Linen Cotton Sarees Online — Pure Salem Linen & Printed Cotton Sarees',
  description:
    'Buy breathable linen cotton sarees online from DRS TRADERS Salem. Lightweight digital printed linen cotton, office wear & festive pure cotton drapes with pan-India shipping & COD.',
  keywords: [
    'linen cotton saree',
    'linen cotton sarees',
    'linen saree online',
    'pure linen cotton saree india',
    'salem linen cotton saree',
    'digital printed linen cotton saree',
    'office wear linen cotton saree',
    'DRS TRADERS linen saree',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/linen-cotton-sarees',
  },
  openGraph: {
    title: 'Linen Cotton Sarees Online — Breathable Salem Drapes | DRS TRADERS',
    description:
      'Shop lightweight linen cotton sarees, digital printed linen weaves, and soft daily & office wear sarees direct from Salem.',
    url: 'https://www.drstraders.in/linen-cotton-sarees',
    type: 'website',
  },
}

const LINEN_COTTON_CONFIG: RegionalLandingConfig = {
  path: '/linen-cotton-sarees',
  breadcrumbName: 'Linen Cotton Sarees',
  badge: 'Salem Craft · Breathable Linen',
  h1: 'Pure Salem Linen Cotton & Printed Sarees Online',
  intro:
    'Discover airy, feather-light linen cotton sarees in soft digital prints, pastel solids, and silver-zari borders crafted for effortless all-day grace in warm Indian weather.',
  editorialHeading: 'Why Salem Linen Cotton Sarees Are Loved Across India',
  editorialParagraphs: [
    'Blending crisp linen yarn with skin-friendly combed cotton, Salem linen cotton sarees deliver cool comfort for office wear, summer occasions, festive lunches, and everyday elegance without losing pleated structure.',
    'From modern digital printed linen cotton sarees in beige, terracotta, royal blue, and parrot green to minimal woven borders, every drape at DRS TRADERS ships straight from Salem with 7-day easy exchange and COD.',
  ],
  highlights: [
    'Breathable All-Day Weave',
    'Crisp Pleats & Graceful Fall',
    'Digital Printed & Solid Borders',
    'Direct Salem Dispatch',
  ],
  faqs: [
    {
      q: 'Are linen cotton sarees comfortable for Indian summer & office wear?',
      a: 'Yes! Linen cotton blends combine natural airflow with soft cotton comfort, making them ideal for warm weather, daily office wear, teachers, and daytime events.',
    },
    {
      q: 'How should I wash and care for a linen cotton saree?',
      a: 'We recommend a gentle cold-water hand wash or mild dry clean for the first wash, drying in shade, and steam ironing on medium heat to keep pleats crisp.',
    },
    {
      q: 'Can I choose individual colour shades in linen cotton sarees?',
      a: 'Yes, you can pick individual colour variants such as Beige, Rust Terracotta, Purple, Royal Blue, Parrot Green, or Electric Blue directly on each saree page.',
    },
  ],
  relatedLinks: [
    { label: 'Salem Sarees', href: '/salem-sarees' },
    { label: 'Kanchi Cotton Sarees', href: '/kanchi-cotton-sarees' },
    { label: 'Kalyani Cotton', href: '/kalyani-cotton-sarees' },
    { label: 'Elampillai Sarees', href: '/elampillai-sarees' },
  ],
}

export default async function LinenCottonSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['linen-cotton', 'kanchipuram', 'kubera-pattu', 'banarasi'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={LINEN_COTTON_CONFIG} products={cards} />
}
