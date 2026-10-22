import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Privacy Policy — DRS TRADERS' }

export default function PrivacyPolicyPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
          <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
            <p><strong>Last updated:</strong> October 2025</p>
            <p>DRS TRADERS (&quot;we&quot;, &quot;our&quot;, &quot;us&quot;) is committed to protecting your privacy. This policy explains how we collect, use, and protect your information.</p>
            <h2 className="text-xl font-bold text-gray-900">Information We Collect</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Name, phone number, email address</li>
              <li>Shipping address</li>
              <li>Payment information (processed securely by Razorpay)</li>
              <li>Order history</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">How We Use Your Information</h2>
            <ul className="list-disc pl-6 space-y-1">
              <li>Processing and delivering your orders</li>
              <li>Sending order updates via WhatsApp/SMS</li>
              <li>Customer support</li>
              <li>Improving our services</li>
            </ul>
            <h2 className="text-xl font-bold text-gray-900">Data Security</h2>
            <p>We use industry-standard encryption and security measures. Payment data is processed by Razorpay and is never stored on our servers.</p>
            <h2 className="text-xl font-bold text-gray-900">Contact</h2>
            <p>Privacy concerns: drstraders07@gmail.com or WhatsApp +91 6374966736</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
