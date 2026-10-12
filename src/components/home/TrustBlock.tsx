import { Shield, Truck, RefreshCw, Receipt, Phone, Star } from 'lucide-react'

const trustItems = [
  { icon: Shield, title: 'Secure Payments', desc: 'UPI, Cards, Net Banking & COD', color: 'text-blue-600', bg: 'bg-blue-50' },
  { icon: Truck, title: 'Pan-India Shipping', desc: 'Fast delivery across all India', color: 'text-green-600', bg: 'bg-green-50' },
  { icon: RefreshCw, title: '7-Day Easy Returns', desc: 'Hassle-free return policy', color: 'text-orange-600', bg: 'bg-orange-50' },
  { icon: Receipt, title: 'GST Invoice', desc: 'Tax invoice for all orders', color: 'text-purple-600', bg: 'bg-purple-50' },
  { icon: Phone, title: 'WhatsApp Support', desc: 'Quick support on WhatsApp', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  { icon: Star, title: 'Trusted by 1000+', desc: 'Happy customers across India', color: 'text-amber-600', bg: 'bg-amber-50' },
]

export default function TrustBlock() {
  return (
    <section className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-purple-500 via-pink-500 to-orange-400 rounded-3xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
          <div className="relative z-10 text-center mb-10">
            <h2 className="text-3xl font-display font-bold text-white mb-2">Why Choose DRS TRADERS?</h2>
            <p className="text-pink-100">Based in Salem, Tamil Nadu — Serving customers across India</p>
          </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {trustItems.map(({ icon: Icon, title, desc, color, bg }) => (
            <div key={title} className="card p-4 text-center hover:shadow-product-hover transition-all duration-300 hover:-translate-y-1">
              <div className={`w-12 h-12 ${bg} rounded-xl flex items-center justify-center mx-auto mb-3`}><Icon className={`w-6 h-6 ${color}`} /></div>
              <div className="font-semibold text-gray-900 text-sm mb-1">{title}</div>
              <div className="text-xs text-gray-500">{desc}</div>
            </div>
          ))}
        </div>
        <div className="mt-8 relative z-10 flex flex-wrap justify-center items-center gap-4 text-sm">
          <span className="font-medium text-white/90">We Accept:</span>
          {['💳 Visa/Mastercard', '📱 UPI', '🏦 Net Banking', '👛 Wallets', '💵 Cash on Delivery'].map((method) => (
            <span key={method} className="px-3 py-1.5 bg-white/20 backdrop-blur-md rounded-lg border border-white/30 text-white text-xs font-semibold">{method}</span>
          ))}
        </div>
        </div>
      </div>
    </section>
  )
}
