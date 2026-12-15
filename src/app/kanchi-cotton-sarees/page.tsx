import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Kanchi Cotton Sarees Online — Kanchipuram Silk & Cotton Temple Border Sarees',
  description:
    'Shop Kanchi cotton saree, Kanchipuram cotton silk, and traditional Tamil Nadu temple border sarees online at DRS TRADERS Salem. Pan-India express shipping, GST billing & COD.',
  keywords: [
    'kanchi cotton saree',
    'kanchipuram cotton saree',
    'kanchi cotton sarees online',
    'kanchi silk cotton saree',
    'kanchipuram saree',
    'temple border cotton saree',
    'tamil nadu kanchi saree',
    'DRS TRADERS kanchi cotton',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/kanchi-cotton-sarees',
  },
  openGraph: {
    title: 'Kanchi Cotton & Kanchipuram Temple Border Sarees | DRS TRADERS',
    description:
      'Authentic Kanchi cotton & Kanchipuram-style silk drapes with korvai temple borders and contrast pallus shipped across India.',
    url: 'https://www.drstraders.in/kanchi-cotton-sarees',
    type: 'website',
  },
}

const KANCHI_COTTON_CONFIG: RegionalLandingConfig = {
  path: '/kanchi-cotton-sarees',
  breadcrumbName: 'Kanchi Cotton Sarees',
  badge: 'Tamil Nadu Tradition · Kanchi & Salem',
  h1: 'Kanchi Cotton & Kanchipuram Heritage Sarees Online',
  intro:
    'Explore graceful Kanchi cotton saree styles alongside lightweight Kanchivaram silk drapes featuring classic korvai borders, contrast pallus, and breathable weaves delivered across India.',
  editorialHeading: 'Guide to Buying Kanchi Cotton & Kanchipuram-Style Sarees',
  editorialParagraphs: [
    'Kanchi cotton sarees are celebrated across South India and beyond for tightly spun borders, sacred temple-inspired motifs, crisp body fall, and rich contrast pallus that transition gracefully from temple visits and family ceremonies to festive gatherings.',
    'At DRS TRADERS Salem, we pair heritage Kanchipuram design inspiration with breathable linen-cotton weaves and party-wear semi-Kanchivaram silk sarees so every shopper finds an authentic drape at fair, direct-from-weaver pricing.',
  ],
  highlights: [
    'Classic Temple Borders',
    'Rich Contrast Pallus',
    'Breathable Cotton & Silk',
    'Pan-India COD Delivery',
  ],
  faqs: [
    {
      q: 'What distinguishes a Kanchi cotton saree style?',
      a: 'Kanchi cotton drapes feature structured weaves, traditional contrast borders inspired by Kanchipuram temple geometry, crisp pleats, and comfortable all-day breathability.',
    },
    {
      q: 'Are Kanchi cotton and Kanchipuram semi-silk sarees shipped across India?',
      a: 'Yes, DRS TRADERS ships across Chennai, Coimbatore, Madurai, Salem, Bengaluru, Hyderabad, Mumbai, Delhi, and all Indian pincodes with Cash on Delivery.',
    },
    {
      q: 'Can I order bulk or wedding family sets of Kanchi-style & Salem sarees?',
      a: 'Yes, contact us on WhatsApp at +91 63749 66736 for bulk family saree orders, uniform colour sets, or GST tax invoice support.',
    },
  ],
  relatedLinks: [
    { label: 'Kalyani Cotton', href: '/kalyani-cotton-sarees' },
    { label: 'Linen Cotton Sarees', href: '/linen-cotton-sarees' },
    { label: 'Salem Sarees', href: '/salem-sarees' },
    { label: 'Elampillai Sarees', href: '/elampillai-sarees' },
  ],
}

export default async function KanchiCottonSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['kanchipuram', 'linen-cotton', 'kubera-pattu', 'banarasi'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={KANCHI_COTTON_CONFIG} products={cards} />
}
