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

import { prisma } from '@/lib/prisma'

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
  viewportFit: 'cover' as const,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in'),
  title: {
    default: 'DRS TRADERS — Royal Silk & Designer Saree Boutique | Salem, Tamil Nadu',
    template: '%s | DRS TRADERS',
  },
  description: 'Discover authentic Kanchipuram Silk, Banarasi Botty, Kubera Pattu, and Linen Cotton Sarees from DRS TRADERS in Salem, Tamil Nadu. Pan-India express shipping with UPI & Cash on Delivery.',
  keywords: [
    'DRS TRADERS',
    'DRS Traders',
    'drstraders',
    'drstraders.in',
    'www.drstraders.in',
    'DRS TRADERS Salem',
    'DRS Traders Tamil Nadu',
    'DRS Traders Sarees',
    'Saree',
    'Sarees online India',
    'Salem silk sarees',
    'Kanchipuram silk saree',
    'Semi Kanchivaram silk saree',
    'Banarasi semi katan saree',
    'Kubera pattu saree',
    'Linen cotton saree',
    'Wedding pattu saree',
    'Designer party wear saree',
    'Pure silk saree Tamil Nadu',
    'Buy saree online cash on delivery',
    'Salem silk saree boutique',
  ],
  authors: [{ name: 'DRS TRADERS', url: 'https://www.drstraders.in' }],
  creator: 'DRS TRADERS',
  publisher: 'DRS TRADERS',
  alternates: {
    canonical: 'https://www.drstraders.in',
  },
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: 'https://www.drstraders.in',
    siteName: 'DRS TRADERS',
    title: 'DRS TRADERS — Royal Silk & Designer Sarees | Salem, Tamil Nadu',
    description: 'Shop curated Kanchipuram Silk, Banarasi Botty, Kubera Pattu, and Linen Cotton Sarees directly from Salem, Tamil Nadu with Pan-India delivery.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DRS TRADERS Silk Sarees Salem' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@drs_traders',
    creator: '@drs_traders',
    title: 'DRS TRADERS — Royal Silk & Designer Sarees',
    description: 'Shop authentic Kanchipuram Silk, Banarasi, Kubera Pattu & Linen Cotton Sarees directly from Salem, Tamil Nadu. Pan-India delivery.',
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

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  let googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || process.env.GOOGLE_SITE_VERIFICATION || ''
  let gaMeasurementId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID || ''

  if (process.env.NEXT_PHASE !== 'phase-production-build') {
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
    } catch {
      // Graceful fallback to env vars during network latency or prerendering
    }
  }

  // Sanitize Google Analytics ID and skip unconfigured placeholders
  const safeGaId =
    /^[A-Za-z0-9_-]+$/.test(gaMeasurementId) && !gaMeasurementId.includes('XXXX')
      ? gaMeasurementId
      : ''

  const jsonLdStore = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': 'https://www.drstraders.in/#store',
    name: 'DRS TRADERS',
    alternateName: ['DRS Traders', 'drstraders', 'DRS Traders Salem', 'DRS TRADERS India'],
    url: 'https://www.drstraders.in',
    logo: 'https://www.drstraders.in/logo.jpg',
    image: 'https://www.drstraders.in/logo.jpg',
    description: 'Authentic Kanchipuram Silk, Banarasi Botty, Kubera Pattu, and Linen Cotton Sarees from Salem, Tamil Nadu.',
    telephone: '+91-6374966736',
    email: 'drstraders07@gmail.com',
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    paymentAccepted: 'Cash on Delivery, UPI, Credit Card, Debit Card, Net Banking',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Salem',
      addressLocality: 'Salem',
      addressRegion: 'Tamil Nadu',
      postalCode: '636001',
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
    areaServed: {
      '@type': 'Country',
      name: 'India',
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
