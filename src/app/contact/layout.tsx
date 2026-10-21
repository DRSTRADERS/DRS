import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Contact DRS TRADERS — Salem, Tamil Nadu | Phone, WhatsApp & Support',
  description: 'Get in touch with DRS TRADERS in Salem, Tamil Nadu. Call or WhatsApp +91 6374966736 for orders, wholesale clothes and cocopeat inquiries. Fast pan-India response.',
  keywords: [
    'DRS TRADERS contact',
    'DRS Traders phone number',
    'DRS Traders whatsapp',
    'DRS Traders Salem address',
    'buy sarees salem contact',
    'cocopeat wholesale inquiry',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/contact',
  },
}

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
