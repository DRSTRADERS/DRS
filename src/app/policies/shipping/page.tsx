import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Shipping Policy — DRS TRADERS' }

export default function ShippingPolicyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Shipping Policy</h1>
          <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
            <p><strong>Last updated:</strong> October 2025</p>
            <h2 className="text-xl font-bold text-gray-900">Delivery Timeframes</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li><strong>Standard Delivery:</strong> 5–7 business days</li>
              <li><strong>Express Delivery:</strong> 2–3 business days</li>
              <li>Orders placed before 2 PM IST are processed the same day</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">Shipping Charges</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Standard shipping: ₹79 (FREE for orders above ₹999)</li>
              <li>Express shipping: ₹149 flat</li>
              <li>Boutique gift &amp; bridal bulk saree orders: Custom insured dispatch calculated at checkout</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">Coverage</h2>
            <p>We ship Pan-India — all 28 states and 8 union territories. Remote areas may require 1–2 additional days.</p>
            <h2 className="text-xl font-bold text-gray-900">Order Tracking</h2>
            <p>Once your order is shipped, you&apos;ll receive a WhatsApp notification with tracking details. You can also track your order at <a href="/track-order" className="text-brand-600 hover:underline">/track-order</a>.</p>
            <h2 className="text-xl font-bold text-gray-900">Contact</h2>
            <p>For shipping queries: WhatsApp +91 6374966736 or email drstraders07@gmail.com</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
