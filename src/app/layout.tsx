import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import '../styles/globals.css'
import { CartProvider } from '@/components/providers/CartProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import FacebookPixel from '@/components/analytics/FacebookPixel'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', weight: ['400', '500', '600', '700', '800'] })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair', weight: ['400', '600', '700', '800', '900'] })

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in'),
  title: {
    default: 'DRS TRADERS — Clothes & Coconut Products | Salem, Tamil Nadu',
    template: '%s | DRS TRADERS',
  },
  description: 'Shop authentic Clothes (Shirt, Saree, Pant, Vesti) and natural Coconut Products (Cocopeat Bricks, Cocopeat Powder, Coconut, Coconut Oil, Coconut Scrubber). Pan-India shipping, UPI & COD available. Salem, Tamil Nadu.',
  keywords: [
    'Clothes',
    'Shirt',
    'Saree',
    'Pant',
    'Vesti',
    'Coconut Products',
    'Cocopeat Bricks',
    'Cocopeat Powder',
    'Coconut',
    'Coconut Oil',
    'Coconut Scrubber',
    'DRS TRADERS',
    'Salem textiles',
    'Tamil Nadu coconut products',
    'buy clothes online India',
    'organic cocopeat',
  ],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://drstraders.in',
    siteName: 'DRS TRADERS',
    title: 'DRS TRADERS — Clothes & Coconut Products | Salem, Tamil Nadu',
    description: 'Shop authentic Clothes (Shirt, Saree, Pant, Vesti) and natural Coconut Products (Cocopeat Bricks, Cocopeat Powder, Coconut, Coconut Oil, Coconut Scrubber).',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DRS TRADERS' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@drs_traders',
    title: 'DRS TRADERS — Clothes & Coconut Products',
    description: 'Shop premium Clothes & natural Coconut Products directly from Salem, Tamil Nadu.',
  },
  robots: { index: true, follow: true },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLdOrg = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'DRS TRADERS',
    url: 'https://drstraders.in',
    logo: 'https://drstraders.in/logo.jpg',
    description: 'Premier supplier of authentic Clothes (Shirt, Saree, Pant, Vesti) and natural Coconut Products (Cocopeat Bricks, Powder, Coconut Oil, Scrubbers).',
    telephone: '+91-6374966736',
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Salem',
      addressRegion: 'Tamil Nadu',
      addressCountry: 'IN',
    },
    contactPoint: [
      {
        '@type': 'ContactPoint',
        telephone: '+91-6374966736',
        contactType: 'customer service',
        availableLanguage: ['English', 'Tamil'],
      },
    ],
  }

  const jsonLdWebsite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'DRS TRADERS',
    url: 'https://drstraders.in',
    potentialAction: {
      '@type': 'SearchAction',
      target: 'https://drstraders.in/clothes?search={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }

  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdOrg) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }}
        />
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');`,
              }}
            />
          </>
        )}
      </head>
      <body className={`${inter.variable} ${playfair.variable} font-sans antialiased text-stone-900 overflow-x-hidden bg-[#FAF9F6] min-h-screen selection:bg-amber-100 selection:text-stone-950`}>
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
