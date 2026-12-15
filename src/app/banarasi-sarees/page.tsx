import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Banarasi Sarees Online — Semi-Katan, Botty Silk & Festive Banarasi Sarees',
  description:
    'Shop authentic Banarasi saree and Banarasi Botty Semi-Katan silk saree collections online at DRS TRADERS. Rich woven motifs, zari borders, Cash on Delivery & pan-India express shipping.',
  keywords: [
    'banarasi saree',
    'banarasi sarees',
    'banarasi saree online',
    'banarasi silk saree',
    'banarasi semi katan saree',
    'banarasi botty saree',
    'wedding banarasi saree india',
    'DRS TRADERS banarasi saree',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/banarasi-sarees',
  },
  openGraph: {
    title: 'Banarasi Sarees Online — Semi-Katan & Wedding Silk | DRS TRADERS',
    description:
      'Explore pure-feel Banarasi Botty Semi-Katan silk sarees and festive brocade weaves with contrast pallu, running blouse & pan-India COD.',
    url: 'https://www.drstraders.in/banarasi-sarees',
    type: 'website',
  },
}

const BANARASI_CONFIG: RegionalLandingConfig = {
  path: '/banarasi-sarees',
  breadcrumbName: 'Banarasi Sarees',
  badge: 'Royal Brocade · Festive Banarasi',
  h1: 'Banarasi Silk & Semi-Katan Sarees Online',
  intro:
    'Explore richly woven Banarasi sarees featuring luminous botty motifs, ornate zari pallus, feather-soft semi-katan drape, and pan-India Cash on Delivery from DRS TRADERS.',
  editorialHeading: 'Shop Banarasi Botty & Soft Semi-Katan Sarees in India',
  editorialParagraphs: [
    'A classic Banarasi saree brings regal brocade texture and festive grandeur to weddings, receptions, pujas, and family celebrations. At DRS TRADERS, our Banarasi Botty Semi-Katan sarees blend rich gold-zari detailing with a breathable, easy-to-drape weave suited for long events across Indian climates.',
    'Each Banarasi saree includes an unstitched matching or contrast jacquard blouse piece, full quality inspection before dispatch, official GST tax invoice, and insured shipping across Tamil Nadu and all of India.',
  ],
  highlights: [
    'Banarasi Semi-Katan',
    'Intricate Botty Weave',
    'Contrast Zari Pallu',
    'Pan-India COD Shipping',
  ],
  faqs: [
    {
      q: 'What is a Banarasi Botty Semi-Katan saree?',
      a: 'Banarasi Semi-Katan silk pairs traditional woven botty motifs and shimmering zari borders with a lightweight, smooth fabric that drapes effortlessly without stiffness.',
    },
    {
      q: 'Does every Banarasi saree come with a blouse piece?',
      a: 'Yes, every Banarasi saree at DRS TRADERS includes an unstitched running or contrast brocade blouse piece unless specified otherwise on the product page.',
    },
    {
      q: 'Is Cash on Delivery available on Banarasi sarees across India?',
      a: 'Yes! We ship Banarasi sarees pan-India via insured express courier with Cash on Delivery (COD), UPI, and Card payment support.',
    },
  ],
  relatedLinks: [
    { label: 'Salem Sarees', href: '/salem-sarees' },
    { label: 'Elampillai Pattu', href: '/elampillai-sarees' },
    { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
    { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
  ],
}

export default async function BanarasiSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['banarasi', 'kanchipuram', 'kubera-pattu', 'linen-cotton'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={BANARASI_CONFIG} products={cards} />
}
