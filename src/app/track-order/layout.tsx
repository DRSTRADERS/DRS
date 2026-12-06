import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Track Your Order — DRS TRADERS Live Shipment Tracking',
  description: 'Track your DRS TRADERS order status in real time. Enter your Order ID or registered mobile number to check package packing, dispatch, courier details, and delivery date.',
  keywords: [
    'DRS TRADERS track order',
    'track saree shipment',
    'track silk saree order',
    'DRS traders delivery status',
  ],
  alternates: {
    canonical: 'https://www.drstraders.in/track-order',
  },
}

export default function TrackOrderLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
