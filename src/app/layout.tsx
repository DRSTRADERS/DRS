import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import '../styles/globals.css'
import { CartProvider } from '@/components/providers/CartProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import FacebookPixel from '@/components/analytics/FacebookPixel'
import { AnimatedBackground } from '@/components/ui/AnimatedBackground'
import PageTransition from '@/components/ui/PageTransition'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '500', '600', '700', '800'] })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', weight: ['400', '600', '700', '800', '900'] })

import { prisma, releaseIdlePrisma } from '@/lib/prisma'

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover' as const,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in'),
  title: {
    default: 'DRS TRADERS — Salem & Elampillai Silk Sarees Online | Kanchipuram & Kubera Pattu',
    template: '%s | DRS TRADERS',
  },
  description: 'Buy authentic Salem sarees, Elampillai pattu sarees, Kanchipuram silk, Banarasi & linen cotton sarees online direct from Salem weavers. Pan-India shipping & COD.',
  keywords: [
    'saree',
    'sarees',
    'sarres',
    'sarees online India',
    'salem saree',
    'salem sarees',
    'salem silk sarees',
    'salem silk saree online',
    'elampillai saree',
    'elampillai sarees',
    'illampillai saree',
    'ellampillai saree',
    'elampillai pattu saree',
    'elampillai soft silk sarees',
    'kanchi cotton saree',
    'kanchipuram cotton saree',
    'kalyani cotton',
    'kalyani cotton saree',
    'banarasi saree',
    'banarasi semi katan saree',
    'kubera pattu saree',
    'linen cotton saree',
    'kanchipuram silk saree',
    'wedding pattu saree Tamil Nadu',
    'buy saree online cash on delivery',
    'DRS TRADERS',
    'DRS TRADERS Salem',
  ],
  authors: [{ name: 'DRS TRADERS', url: 'https://www.drstraders.in' }],
  creator: 'DRS TRADERS',
  publisher: 'DRS TRADERS',
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.drstraders.in',
    siteName: 'DRS TRADERS',
    title: 'DRS TRADERS — Salem & Elampillai Silk Sarees Online',
    description: 'Shop authentic Salem sarees, Elampillai pattu, Kanchipuram Silk, Kubera Pattu & Linen Cotton Sarees direct from Salem weavers with Pan-India COD.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DRS TRADERS Salem & Elampillai Silk Sarees' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@drs_traders',
    creator: '@drs_traders',
    title: 'DRS TRADERS — Salem & Elampillai Silk Sarees Online',
    description: 'Authentic Salem sarees, Elampillai pattu, Kanchipuram Silk, Banarasi & Linen Cotton Sarees direct from Salem, Tamil Nadu.',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION || '',
  },
}

const LAYOUT_SETTINGS_TTL_MS = 5 * 60 * 1000
let cachedLayoutSettings: { googleVerification: string; gaMeasurementId: string; expiresAt: number } | null = null

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION || ''
  let gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''

  if (cachedLayoutSettings && cachedLayoutSettings.expiresAt > Date.now()) {
    googleVerification = cachedLayoutSettings.googleVerification || googleVerification
    gaMeasurementId = cachedLayoutSettings.gaMeasurementId || gaMeasurementId
  } else if (process.env.NEXT_PHASE !== 'phase-production-build') {
    try {
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('Settings query timeout')), 1200)
      )
      const settings = await Promise.race([
        prisma.siteSettings.findMany({
          where: {
            key: { in: ['google_site_verification', 'ga_measurement_id', 'google_analytics_id'] }
          }
        }),
        timeoutPromise,
      ])
      for (const s of settings) {
        if (s.key === 'google_site_verification' && s.value) googleVerification = s.value
        if ((s.key === 'ga_measurement_id' || s.key === 'google_analytics_id') && s.value) gaMeasurementId = s.value
      }
      cachedLayoutSettings = {
        googleVerification,
        gaMeasurementId,
        expiresAt: Date.now() + LAYOUT_SETTINGS_TTL_MS,
      }
    } catch {
      // Graceful fallback to env vars during network latency or prerendering
    } finally {
      await releaseIdlePrisma()
    }
  }

  // Sanitize Google Analytics ID and skip unconfigured placeholders
  const safeGaId =
    /^[A-Za-z0-9_-]+$/.test(gaMeasurementId) && !gaMeasurementId.includes('XXXX')
      ? gaMeasurementId
      : ''

  const jsonLdStore = {
    '@context': 'https://schema.org',
    '@type': ['Store', 'ClothingStore'],
    '@id': 'https://www.drstraders.in/#store',
    name: 'DRS TRADERS',
    alternateName: ['DRS Traders', 'DRS TRADERS Salem', 'DRS Sarees Salem', 'DRS Elampillai Sarees'],
    url: 'https://www.drstraders.in',
    logo: 'https://www.drstraders.in/logo.jpg',
    image: 'https://www.drstraders.in/logo.jpg',
    description: 'Authentic Salem Silk Sarees, Elampillai Pattu Sarees, Kanchipuram Silk, Banarasi Semi-Katan, Kubera Pattu, and Linen Cotton Sarees from Salem, Tamil Nadu.',
    telephone: '+91-6374966736',
    email: 'drstraders07@gmail.com',
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash on Delivery, UPI, Credit Card, Debit Card, Net Banking',
    knowsAbout: [
      'Salem Sarees',
      'Salem Silk Sarees',
      'Elampillai Sarees',
      'Illampillai Sarees',
      'Ellampillai Sarees',
      'Elampillai Pattu Sarees',
      'Kanchipuram Silk Sarees',
      'Kanchi Cotton Sarees',
      'Kalyani Cotton Sarees',
      'Kubera Pattu Sarees',
      'Banarasi Silk Sarees',
      'Linen Cotton Sarees',
    ],
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Edappadi, Salem District',
      addressLocality: 'Salem',
      addressRegion: 'Tamil Nadu',
      postalCode: '636306',
      addressCountry: 'IN',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: '11.6643',
      longitude: '78.1460',
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '08:00',
        closes: '21:00',
      },
    ],
    areaServed: [
      { '@type': 'City', name: 'Elampillai' },
      { '@type': 'City', name: 'Salem' },
      { '@type': 'State', name: 'Tamil Nadu' },
      { '@type': 'Country', name: 'India' },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'DRS TRADERS Saree Collections',
      itemListElement: [
        { '@type': 'OfferCatalog', name: 'Salem Sarees', url: 'https://www.drstraders.in/salem-sarees' },
        { '@type': 'OfferCatalog', name: 'Elampillai Sarees', url: 'https://www.drstraders.in/elampillai-sarees' },
        { '@type': 'OfferCatalog', name: 'Banarasi Sarees', url: 'https://www.drstraders.in/banarasi-sarees' },
        { '@type': 'OfferCatalog', name: 'Linen Cotton Sarees', url: 'https://www.drstraders.in/linen-cotton-sarees' },
        { '@type': 'OfferCatalog', name: 'Kanchi Cotton Sarees', url: 'https://www.drstraders.in/kanchi-cotton-sarees' },
        { '@type': 'OfferCatalog', name: 'Kalyani Cotton Sarees', url: 'https://www.drstraders.in/kalyani-cotton-sarees' },
        { '@type': 'OfferCatalog', name: 'Kanchipuram Silk Sarees', url: 'https://www.drstraders.in/sarees?collection=kanchipuram' },
        { '@type': 'OfferCatalog', name: 'Kubera Pattu Sarees', url: 'https://www.drstraders.in/sarees?collection=kubera-pattu' },
      ],
    },
    sameAs: [
      'https://www.instagram.com/drs_traders',
      'https://wa.me/916374966736',
    ],
  }

  const jsonLdWebsite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': 'https://www.drstraders.in/#website',
    name: 'DRS TRADERS',
    url: 'https://www.drstraders.in',
    description: 'Shop Kanchipuram Silk, Banarasi Botty, Kubera Pattu & Linen Cotton Sarees online from Salem, Tamil Nadu',
    publisher: {
      '@id': 'https://www.drstraders.in/#store',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.drstraders.in/sarees?search={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: 'en-IN',
  }

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        {/* Preconnect & DNS-Prefetch for External Media */}
        <link rel="preconnect" href="https://images.unsplash.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href="https://images.unsplash.com" />
        {/* Preload Responsive Hero Banner for Instant LCP */}
        <link
          rel="preload"
          as="image"
          href="/images/hero-banner-mobile.jpg"
          media="(max-width: 640px)"
          // @ts-ignore
          fetchpriority="high"
        />
        <link
          rel="preload"
          as="image"
          href="/images/hero-banner.jpg"
          media="(min-width: 641px)"
          // @ts-ignore
          fetchpriority="high"
        />
        {googleVerification && (
          <meta name="google-site-verification" content={googleVerification} />
        )}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdStore) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }}
        />
        {safeGaId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${safeGaId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${safeGaId}');`,
              }}
            />
          </>
        )}
      </head>
      <body className="font-sans antialiased text-stone-900 bg-[#FAF9F6] min-h-[100dvh] selection:bg-amber-100 selection:text-stone-950 relative">
        <AnimatedBackground />
        <FacebookPixel />
        <SessionProvider>
          <CartProvider>
            <PageTransition>
              {children}
            </PageTransition>
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
