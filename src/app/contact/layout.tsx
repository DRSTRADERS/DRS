import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact DRS TRADERS — Salem, Tamil Nadu | Saree Concierge & Support',
  description: 'Get in touch with DRS TRADERS in Salem, Tamil Nadu. Call or WhatsApp +91 6374966736 for silk saree styling, bridal bulk orders, and pan-India delivery support.',
  keywords: [
    'DRS TRADERS contact',
    'DRS Traders phone number',
    'DRS Traders whatsapp',
    'DRS Traders Salem address',
    'buy sarees salem contact',
    'bridal saree wholesale inquiry',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/contact',
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
