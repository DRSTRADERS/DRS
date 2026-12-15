import type { Metadata } from 'next'
import { unstable_noStore as noStore } from 'next/cache'
import RegionalSareeLanding, { type RegionalLandingConfig } from '@/components/seo/RegionalSareeLanding'
import { fetchSanitizedActiveSarees, expandProductVariants, prioritizeCollections } from '@/lib/catalog'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export const metadata: Metadata = {
  title: 'Elampillai Sarees Online (Illampillai / Ellampillai) — Original Pattu & Soft Silk',
  description:
    'Buy original Elampillai saree (Illampillai / Ellampillai pattu sarees) and soft silk sarees online from DRS TRADERS Salem. Feather-soft Kubera Pattu, zari borders & pan-India COD.',
  keywords: [
    'elampillai saree',
    'elampillai sarees',
    'illampillai saree',
    'illampillai sarees',
    'ellampillai saree',
    'ellampillai sarees',
    'elampillai pattu saree',
    'elampillai soft silk sarees',
    'elampillai sarees online shopping',
    'elampillai wedding sarees',
    'kubera pattu elampillai saree',
    'DRS TRADERS elampillai',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/elampillai-sarees',
  },
  openGraph: {
    title: 'Elampillai Sarees Online — Elampillai Pattu & Soft Silk Sarees | DRS TRADERS',
    description:
      'Shop authentic Elampillai soft pattu, Kubera Pattu, temple border bridal silks, and festive sarees direct from Salem weavers with Cash on Delivery.',
    url: 'https://www.drstraders.in/elampillai-sarees',
    type: 'website',
  },
}

const ELAMPILLAI_CONFIG: RegionalLandingConfig = {
  path: '/elampillai-sarees',
  breadcrumbName: 'Elampillai Sarees',
  badge: 'Elampillai & Salem · Heritage Pattu',
  h1: 'Original Elampillai Pattu & Soft Silk Sarees Online',
  intro:
    'Discover feather-soft Elampillai sarees, luminous Kubera Pattu shades, traditional temple korvai borders, and bridal silk weaves curated straight from the Salem–Elampillai weaving belt.',
  editorialHeading: 'Guide to Authentic Elampillai (Illampillai / Ellampillai) Pattu Sarees',
  editorialParagraphs: [
    'Located in Salem district just minutes from our dispatch centre, Elampillai—often searched online as Illampillai or Ellampillai—is celebrated throughout Tamil Nadu and India for producing gorgeous soft silk pattu sarees that drape effortlessly, gleam under festive lights, and offer remarkable value compared to heavy traditional silks.',
    'DRS TRADERS brings you direct-from-weaver Elampillai pattu styles—including multi-shade Kubera Pattu, party-wear semi-Kanchivaram silk, and festive Banarasi brocades—delivered pan-India with easy 7-day exchange and official GST billing.',
  ],
  highlights: [
    'Elampillai Soft Pattu',
    'Temple Zari Borders',
    'Multi-Shade Kubera Pattu',
    'Direct Salem Dispatch',
  ],
  faqs: [
    {
      q: 'What is special about Elampillai pattu sarees?',
      a: 'Elampillai pattu sarees are loved for their ultra-soft texture, lightweight comfort for all-day functions, vibrant temple zari borders, and rich bridal silk look at accessible prices.',
    },
    {
      q: 'Are Kubera Pattu and soft silk sarees genuine Elampillai-belt weaves?',
      a: 'Yes! All pattu and silk collections at DRS TRADERS are sourced directly from trusted weaving units in the Salem–Elampillai belt and quality-checked before shipping.',
    },
    {
      q: 'Do you ship Elampillai sarees across India with Cash on Delivery?',
      a: 'Yes, we deliver Elampillai sarees across India (Tamil Nadu, Karnataka, Kerala, Andhra Pradesh, Maharashtra, Delhi & beyond) via insured courier with COD and UPI payment options.',
    },
  ],
  relatedLinks: [
    { label: 'Salem Sarees', href: '/salem-sarees' },
    { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
    { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
    { label: 'Banarasi Silk', href: '/sarees?collection=banarasi' },
  ],
}

export default async function ElampillaiSareesPage() {
  noStore()
  const sarees = await fetchSanitizedActiveSarees()
  const ordered = prioritizeCollections(sarees, ['kubera-pattu', 'kanchipuram', 'banarasi', 'linen-cotton'])
  const cards = expandProductVariants(ordered)

  return <RegionalSareeLanding config={ELAMPILLAI_CONFIG} products={cards} />
}
