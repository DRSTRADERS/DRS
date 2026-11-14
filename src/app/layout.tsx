import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import '../styles/globals.css'
import { CartProvider } from '@/components/providers/CartProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import FacebookPixel from '@/components/analytics/FacebookPixel'
import { AnimatedBackground } from '@/components/ui/AnimatedBackground'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '500', '600', '700', '800'] })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', weight: ['400', '600', '700', '800', '900'] })

import { prisma } from '@/lib/prisma'

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in'),
  title: {
    default: 'DRS TRADERS — Clothes & Coconut Products | Salem, Tamil Nadu',
    template: '%s | DRS TRADERS',
  },
  description: 'Shop authentic Clothes (Silk Sarees, Cotton Shirts, Pants, Vestis) and pure Coconut Products (Cocopeat 5kg Blocks, Powder, Cold-Pressed Coconut Oil, Coir Scrubbers) from DRS TRADERS. Pan-India shipping with Cash on Delivery & UPI from Salem, Tamil Nadu.',
  keywords: [
    // Brand Variations
    'DRS TRADERS',
    'DRS Traders',
    'drstraders',
    'drstraders.in',
    'www.drstraders.in',
    'DRS TRADERS Salem',
    'DRS Traders Tamil Nadu',
    'DRS Traders online store',
    // Clothes & Textile Keywords
    'Clothes',
    'Shirt',
    'Saree',
    'Pant',
    'Vesti',
    'Salem sarees',
    'Kanchipuram silk saree',
    'Banarasi silk saree',
    'Pure cotton saree',
    'Daily wear cotton saree',
    'Wedding pattu saree',
    'Designer organza saree',
    'Mens cotton shirts',
    'Formal shirts for men',
    'Cotton pants trousers',
    'Traditional south Indian vesti dhoti',
    'Salem textiles online shopping',
    // Coconut & Cocopeat Keywords
    'Coconut Products',
    'Cocopeat Bricks',
    'Cocopeat Powder',
    'Coconut',
    'Coconut Oil',
    'Coconut Scrubber',
    'Cocopeat block 5kg',
    'Cocopeat wholesale Tamil Nadu',
    'Organic cocopeat for gardening',
    'Cold pressed pure coconut oil',
    'Natural coconut coir scrubbers',
    // High-Intent Buyer Keywords
    'buy clothes online India',
    'buy saree online cash on delivery',
    'cocopeat pan India delivery',
    'Salem wholesale clothes',
    'DRS Traders shopping',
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
    title: 'DRS TRADERS — Clothes & Coconut Products | Salem, Tamil Nadu',
    description: 'Shop authentic Clothes (Silk Sarees, Cotton Shirts, Pants, Vestis) and pure Coconut Products (Cocopeat 5kg Blocks, Powder, Coconut Oil, Scrubbers) directly from Salem, Tamil Nadu.',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DRS TRADERS Salem' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@drs_traders',
    creator: '@drs_traders',
    title: 'DRS TRADERS — Clothes & Coconut Products',
    description: 'Shop premium Clothes & natural Coconut Products directly from Salem, Tamil Nadu. Pan-India delivery.',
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

  // Sanitize Google Analytics ID to prevent script injection
  const safeGaId = /^[A-Za-z0-9_-]+$/.test(gaMeasurementId) ? gaMeasurementId : ''

  const jsonLdStore = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': 'https://www.drstraders.in/#store',
    name: 'DRS TRADERS',
    alternateName: ['DRS Traders', 'drstraders', 'DRS Traders Salem', 'DRS TRADERS India'],
    url: 'https://www.drstraders.in',
    logo: 'https://www.drstraders.in/logo.jpg',
    image: 'https://www.drstraders.in/logo.jpg',
    description: 'Authentic Clothes (Silk Sarees, Cotton Shirts, Pants, Vestis) and natural Coconut Products (Cocopeat Blocks, Powder, Cold-Pressed Coconut Oil, Eco Scrubbers) based in Salem, Tamil Nadu.',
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
    description: 'Shop Clothes and Coconut Products online from Salem, Tamil Nadu',
    publisher: {
      '@id': 'https://www.drstraders.in/#store',
    },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://www.drstraders.in/clothes?search={search_term_string}',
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
      <body className="font-sans antialiased text-stone-900 overflow-x-hidden bg-[#FAF9F6] min-h-screen selection:bg-amber-100 selection:text-stone-950 relative">
        <AnimatedBackground />
        <FacebookPixel />
        <SessionProvider>
          <CartProvider>
            {children}
          </CartProvider>
        </SessionProvider>
      </body>
    </html>
  )
}
