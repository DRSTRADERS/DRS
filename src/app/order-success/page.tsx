import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'
import { CheckCircle, Package, MessageCircle, Home } from 'lucide-react'

export default function OrderSuccessPage({ searchParams }: { searchParams: { orderId?: string } }) {
  const orderId = searchParams.orderId || 'DRS-UNKNOWN'

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center px-4 py-8">
        <div className="max-w-md w-full text-center">
          <div className="card p-8">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="w-10 h-10 text-green-500" />
            </div>
            <h1 className="font-display text-2xl font-bold text-gray-900 mb-2">Order Placed Successfully!</h1>
            <p className="text-gray-500 mb-4">Thank you for shopping with DRS TRADERS 🎉</p>
            <div className="bg-gray-50 rounded-xl p-4 mb-6">
              <p className="text-sm text-gray-600">Your Order ID</p>
              <p className="font-mono font-bold text-brand-600 text-lg">{orderId}</p>
              <p className="text-xs text-gray-500 mt-1">You&apos;ll receive a WhatsApp confirmation shortly</p>
            </div>
            <div className="space-y-3">
              <Link href={`/track-order?orderId=${orderId}`} className="btn-primary w-full flex items-center gap-2 justify-center">
                <Package className="w-4 h-4" /> Track Your Order
              </Link>
              <a href={`https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20I%20have%20placed%20order%20${encodeURIComponent(orderId)}.%20Please%20confirm%20my%20order%20details!`} className="btn-whatsapp w-full flex items-center gap-2 justify-center font-bold shadow-md hover:shadow-lg transition-all">
                <MessageCircle className="w-4 h-4" /> Get Instant WhatsApp Confirmation
              </a>
              <Link href="/" className="btn-secondary w-full flex items-center gap-2 justify-center">
                <Home className="w-4 h-4" /> Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
