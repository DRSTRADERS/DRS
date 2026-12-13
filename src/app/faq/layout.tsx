import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Frequently Asked Questions (FAQ) — Salem & Elampillai Sarees',
  description: 'Find answers about shipping, pan-India delivery, 7-day easy returns, payment methods (COD, UPI, cards), and GST invoice for DRS TRADERS orders.',
  keywords: [
    'DRS TRADERS FAQ',
    'DRS Traders return policy',
    'DRS Traders shipping time',
    'DRS Traders cash on delivery',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/faq',
  },
}

export default function FAQLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
