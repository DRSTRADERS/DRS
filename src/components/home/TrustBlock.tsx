import { ShieldCheck, Truck, RotateCcw, FileText, MessageCircle, Award, CheckCircle2 } from 'lucide-react'

const trustPillars = [
  {
    icon: ShieldCheck,
    title: '100% Secure Checkout',
    desc: 'Bank-grade 256-bit encryption for UPI, RuPay, Visa, and COD orders.',
    accent: 'text-amber-700 bg-amber-50/80 border-amber-200/60',
  },
  {
    icon: Truck,
    title: 'Pan-India Express Shipping',
    desc: 'Carefully packaged and insured courier dispatch with live tracking.',
    accent: 'text-emerald-700 bg-emerald-50/80 border-emerald-200/60',
  },
  {
    icon: RotateCcw,
    title: '7-Day Easy Exchange',
    desc: 'Hassle-free exchange guarantee on unworn sarees in original folded condition.',
    accent: 'text-purple-700 bg-purple-50/80 border-purple-200/60',
  },
  {
    icon: FileText,
    title: 'Official GST Invoices',
    desc: 'Transparent pricing with compliant tax invoices for boutique & bridal bulk orders.',
    accent: 'text-stone-800 bg-stone-100 border-stone-200',
  },
  {
    icon: MessageCircle,
    title: 'Direct WhatsApp Stylist',
    desc: 'Speak with our Salem saree specialists for drape photos, blouse details & bridal bookings.',
    accent: 'text-emerald-700 bg-emerald-50/80 border-emerald-200/60',
  },
  {
    icon: Award,
    title: 'Master-Woven Zari Silk',
    desc: 'Authentic Kanchipuram, Banarasi, Kubera Pattu & linen cotton sarees vetted for purity.',
    accent: 'text-amber-700 bg-amber-50/80 border-amber-200/60',
  },
]

export default function TrustBlock() {
  return (
    <section className="py-14 sm:py-20 relative">
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="relative bg-white rounded-3xl border border-stone-200/80 p-6 sm:p-10 lg:p-14 shadow-[0_20px_50px_-24px_rgba(24,8,34,0.12)]">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10 pb-8 border-b border-stone-200/70">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-800 mb-2 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
                <span>The DRS Traders Standard</span>
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
                Why Customers Choose DRS TRADERS
              </h2>
            </div>
            <p className="text-stone-500 text-xs sm:text-sm max-w-md leading-relaxed">
              Based in Salem, Tamil Nadu — Celebrated for royal silk heritage sarees, intricate zari work, and timeless grace.
            </p>
          </div>

          {/* Pillars Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {trustPillars.map(({ icon: Icon, title, desc, accent }) => (
              <div 
                key={title}
                className="group scroll-reveal-item relative p-5 sm:p-6 rounded-2xl bg-[#FAF8F5] hover:bg-white border border-stone-200/70 hover:border-amber-300/80 transition-all duration-300 hover:shadow-md"
              >
                <div className={`w-10 h-10 rounded-xl border flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-105 ${accent}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-base mb-1.5">
                  {title}
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>

          {/* Payment Guarantee Ribbon */}
          <div className="mt-10 pt-7 border-t border-stone-200/70 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="font-semibold text-stone-800">Official Merchant Verification:</span>
              <span>100% Safe &amp; PCI-DSS Compliant</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
              {['UPI (GPay / PhonePe)', 'RuPay', 'Visa / Mastercard', 'Net Banking', 'Cash on Delivery'].map((mode) => (
                <span 
                  key={mode} 
                  className="px-2.5 py-1 rounded-full bg-stone-100 border border-stone-200/80 text-stone-700 font-medium text-[11px]"
                >
                  {mode}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
