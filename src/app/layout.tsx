import type { Metadata } from 'next'
import { Inter, Playfair_Display } from 'next/font/google'
import '../styles/globals.css'
import { CartProvider } from '@/components/providers/CartProvider'
import { SessionProvider } from '@/components/providers/SessionProvider'
import FacebookPixel from '@/components/analytics/FacebookPixel'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const playfair = Playfair_Display({ subsets: ['latin'], variable: '--font-playfair' })

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in'),
  title: {
    default: 'DRS TRADERS — Premium Clothes & Quality Coconut Products | Salem, Tamil Nadu',
    template: '%s | DRS TRADERS',
  },
  description: 'Shop premium clothes (silk sarees, cotton wear, designer wear) and high-quality coconut products. Pan-India shipping. UPI & COD available. Based in Salem, Tamil Nadu.',
  keywords: ['clothes', 'coconut products', 'sarees', 'cocopeat', 'DRS TRADERS', 'Salem', 'Tamil Nadu', 'kanchipuram silk', 'banarasi saree', 'cocopeat block'],
  openGraph: {
    type: 'website',
    locale: 'en_IN',
    url: process.env.NEXT_PUBLIC_APP_URL,
    siteName: 'DRS TRADERS',
    images: [{ url: '/og-image.jpg', width: 1200, height: 630, alt: 'DRS TRADERS' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: '@drs_traders',
  },
  robots: { index: true, follow: true },
  verification: { google: 'your-google-verification-code' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <head>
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
      <body className={`${inter.className} antialiased text-stone-900 overflow-x-hidden bg-[#FAF9F6] min-h-screen selection:bg-purple-100 selection:text-purple-900`}>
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
