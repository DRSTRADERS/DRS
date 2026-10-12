import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import type { Metadata } from 'next'

export const metadata: Metadata = { title: 'Terms of Service — DRS TRADERS' }

export default function TermsPage() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="font-display text-3xl font-bold text-gray-900 mb-8">Terms of Service</h1>
          <div className="prose prose-gray max-w-none space-y-6 text-gray-700">
            <p><strong>Last updated:</strong> October 2025</p>
            <p>By using DRS TRADERS website and placing orders, you agree to these terms.</p>
            <h2 className="text-xl font-bold text-gray-900">Products & Pricing</h2>
            <p>All prices are in Indian Rupees (INR) and inclusive of applicable taxes. We reserve the right to change prices without notice.</p>
            <h2 className="text-xl font-bold text-gray-900">Orders</h2>
            <p>Order acceptance is confirmed via WhatsApp notification. We reserve the right to cancel orders due to stock issues or payment failures, with full refund.</p>
            <h2 className="text-xl font-bold text-gray-900">Payments</h2>
            <p>Payments are processed securely via Razorpay. COD orders require payment at the time of delivery.</p>
            <h2 className="text-xl font-bold text-gray-900">Governing Law</h2>
            <p>These terms are governed by the laws of India. Disputes are subject to jurisdiction of Salem, Tamil Nadu courts.</p>
            <h2 className="text-xl font-bold text-gray-900">Contact</h2>
            <p>Questions: drstraders07@gmail.com | +91 6374966736</p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
