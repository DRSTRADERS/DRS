import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Salem Sarees Online — Pure Salem Silk, Linen Cotton & Wedding Sarees',
  description:
    'Shop authentic Salem sarees online at DRS TRADERS. Direct from Salem looms: Kanchipuram silk, Banarasi, Kubera Pattu & linen cotton sarees with Pan-India COD & GST invoice.',
  keywords: [
    'salem saree',
    'salem sarees',
    'salem silk sarees',
    'salem silk saree online',
    'salem linen cotton saree',
    'salem pattu saree',
    'best saree shop in salem',
    'DRS TRADERS salem',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/salem-sarees',
  },
  openGraph: {
    title: 'Salem Sarees Online — Pure Salem Silk, Linen & Pattu Sarees | DRS TRADERS',
    description:
      'Authentic Salem silk sarees, Kanchipuram zari borders, Kubera Pattu, and breathable Salem linen cotton sarees shipped across India.',
    url: 'https://www.drstraders.in/salem-sarees',
    type: 'website',
  },
}

const SALEM_CONFIG: RegionalLandingConfig = {
  path: '/salem-sarees',
  breadcrumbName: 'Salem Sarees',
  badge: 'Salem, Tamil Nadu · Loom Direct',
  h1: 'Authentic Salem Silk & Linen Sarees Direct from Weavers',
  intro:
    'Explore Salem’s finest handpicked silk sarees, Elampillai pattu drapes, semi-Kanchivaram zari borders, and breathable Salem linen cotton sarees crafted for weddings, festivals, and everyday grace.',
  editorialHeading: 'Why Salem Sarees from DRS TRADERS Stand Apart',
  editorialParagraphs: [
    'Salem, Tamil Nadu is renowned across India as one of South India’s premier silk and handloom textile hubs. From luminous bridal silk weaves and temple-border Kubera Pattu to crisp printed linen cotton sarees suited for warm Indian summers, Salem weavers blend heritage zari craftsmanship with effortless comfort.',
    'At DRS TRADERS (Salem & Edappadi), every saree is directly sourced, checked for colour fastness and weave finish, and dispatched nationwide with free shipping offers, UPI, and Cash on Delivery.',
  ],
  highlights: [
    'Salem Pure & Soft Silk',
    'Elampillai & Kubera Pattu',
    'Printed Linen Cotton',
    'UPI & Cash on Delivery',
  ],
  faqs: [
    {
      q: 'What types of Salem sarees are available at DRS TRADERS?',
      a: 'We stock Kanchipuram & Semi-Kanchivaram silk sarees, Kubera Pattu sarees, Banarasi Semi-Katan sarees, and Digital Printed Salem Linen Cotton sarees with an unstitched blouse piece.',
    },
    {
      q: 'Can I order Salem sarees online with Cash on Delivery?',
      a: 'Yes! You can order any Salem saree online using Cash on Delivery (COD) up to ₹15,000 or instant UPI, Cards, and Net Banking across all serviceable Indian pincodes.',
    },
    {
      q: 'How fast do Salem sarees ship across India?',
      a: 'Orders ship directly from Salem, Tamil Nadu within 24–48 hours with tracking links sent on WhatsApp and SMS (Standard 5–7 business days, Express 2–3 days).',
    },
  ],
  relatedLinks: [
    { label: 'Elampillai Sarees', href: '/elampillai-sarees' },
    { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
    { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
    { label: 'Linen & Cotton', href: '/sarees?collection=linen-cotton' },
  ],
}

export default async function SalemSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['kanchipuram', 'linen-cotton', 'kubera-pattu', 'banarasi'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={SALEM_CONFIG} products={cards} />
}
