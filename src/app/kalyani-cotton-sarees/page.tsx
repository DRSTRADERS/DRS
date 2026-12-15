import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Kalyani Cotton Sarees Online — Salem Kalyani Cotton & Silk Cotton Drapes',
  description:
    'Shop Kalyani cotton and Kalyani cotton saree styles online at DRS TRADERS Salem. Lightweight zari-border cotton drapes, Elampillai soft weaves & Salem linen cotton with pan-India COD.',
  keywords: [
    'kalyani cotton',
    'kalyani cotton saree',
    'kalyani cotton sarees',
    'kalyani cotton saree online',
    'kalyani cotton salem',
    'kalyani silk cotton saree',
    'tamil nadu cotton sarees',
    'DRS TRADERS kalyani cotton',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/kalyani-cotton-sarees',
  },
  openGraph: {
    title: 'Kalyani Cotton Sarees Online — Direct from Salem Weavers | DRS TRADERS',
    description:
      'Explore Kalyani cotton sarees, soft border cotton-linen weaves, and vibrant Elampillai festive drapes shipped pan-India with Cash on Delivery.',
    url: 'https://www.drstraders.in/kalyani-cotton-sarees',
    type: 'website',
  },
}

const KALYANI_COTTON_CONFIG: RegionalLandingConfig = {
  path: '/kalyani-cotton-sarees',
  breadcrumbName: 'Kalyani Cotton Sarees',
  badge: 'South Indian Classic · Cotton & Zari',
  h1: 'Kalyani Cotton & Salem Woven Cotton Sarees Online',
  intro:
    'Discover vibrant Kalyani cotton saree aesthetics alongside lightweight Salem linen-cotton and Elampillai soft weaves—crafted for effortless summer drape, temple visits, and daily elegance.',
  editorialHeading: 'Shop Kalyani Cotton & Traditional Salem Cotton Drapes',
  editorialParagraphs: [
    'Renowned across Tamil Nadu for rich zari-touched borders, bold contrast pallus, and breathable cotton softness, Kalyani cotton sarees offer the festive dignity of silk with the light, sweat-friendly comfort of cotton.',
    'DRS TRADERS ships direct from Salem district—Tamil Nadu’s heartland of cotton, linen, and Elampillai soft-silk weaving—offering transparent pricing, quality-checked drapes, 7-day easy returns, and fast pan-India courier delivery.',
  ],
  highlights: [
    'Festive Cotton Grace',
    'Soft Border Comfort',
    'Vibrant Dual-Tone Shades',
    'Pan-India Express & COD',
  ],
  faqs: [
    {
      q: 'Why do shoppers across Tamil Nadu & India choose Kalyani cotton sarees?',
      a: 'Kalyani cotton sarees give the festive gleam of contrast borders and zari pallus while keeping the breathable lightness and comfort of cotton for long ceremonies.',
    },
    {
      q: 'Do you ship Kalyani cotton & Salem cotton drapes across India?',
      a: 'Yes, we dispatch pan-India directly from Salem district with insured delivery, live tracking, UPI, cards, and Cash on Delivery (COD).',
    },
    {
      q: 'How can I inquire about new Kalyani cotton colours or bulk orders?',
      a: 'Message our Salem team directly on WhatsApp at +91 63749 66736 for fresh loom availability, live photos, and wedding bulk inquiries.',
    },
  ],
  relatedLinks: [
    { label: 'Kanchi Cotton Sarees', href: '/kanchi-cotton-sarees' },
    { label: 'Linen Cotton Sarees', href: '/linen-cotton-sarees' },
    { label: 'Salem Sarees', href: '/salem-sarees' },
    { label: 'Elampillai Sarees', href: '/elampillai-sarees' },
  ],
}

export default async function KalyaniCottonSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['linen-cotton', 'kanchipuram', 'kubera-pattu', 'banarasi'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={KALYANI_COTTON_CONFIG} products={cards} />
}
