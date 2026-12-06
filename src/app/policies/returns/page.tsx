import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Return & Refund Policy — DRS TRADERS' }

export default function ReturnsPolicyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Return & Refund Policy</h1>
          <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
            <p><strong>Last updated:</strong> October 2025</p>
            <h2 className="text-xl font-bold text-gray-900">7-Day Return Policy</h2>
            <p>We accept returns within 7 days of delivery for most products. Items must be unused, unwashed, and in original packaging.</p>
            <h2 className="text-xl font-bold text-gray-900">Eligible for Return</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Defective or damaged products</li>
              <li>Wrong item delivered</li>
              <li>Sarees with manufacturing defects</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">Non-Returnable</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Sarees altered, fall/pico stitched, or with detached tassels</li>
              <li>Items worn, washed, or damaged after delivery</li>
              <li>Items without original boutique packaging &amp; tags</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">Refund Process</h2>
            <p>Refunds are processed within 5–7 business days to the original payment method. COD orders receive bank transfer refunds.</p>
            <h2 className="text-xl font-bold text-gray-900">How to Initiate Return</h2>
            <p>WhatsApp us at +91 6374966736 with your Order ID and photos of the issue. We&apos;ll guide you through the process.</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
