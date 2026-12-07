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
    <section className="py-16 sm:py-24 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] h-[420px] bg-gradient-to-r from-fuchsia-200/40 via-amber-200/35 to-emerald-200/40 blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8">
        <div className="relative bg-white/75 backdrop-blur-xl rounded-3xl border border-amber-200/60 p-5 sm:p-10 lg:p-14 shadow-[0_24px_60px_-20px_rgba(88,28,135,0.14)]">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase bg-amber-50 text-amber-900 border border-amber-200/80 mb-3 shadow-xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-700" />
              <span>The DRS Traders Standard</span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
              Why Customers Choose DRS TRADERS
            </h2>
            <p className="text-stone-500 text-sm sm:text-base mt-2 leading-relaxed">
              Based in Salem, Tamil Nadu — Celebrated for royal silk heritage sarees, intricate zari work, and timeless grace.
            </p>
          </div>

          {/* Pillars Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {trustPillars.map(({ icon: Icon, title, desc, accent }) => (
              <div 
                key={title}
                className="group silk-sheen-card scroll-reveal-item relative p-6 rounded-2xl bg-stone-50/75 hover:bg-white border border-stone-200/60 hover:border-amber-300/70 hover:shadow-md"
              >
                <div className={`w-12 h-12 rounded-xl border flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${accent}`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-serif font-bold text-stone-900 text-base mb-1.5 group-hover:text-stone-950">
                  {title}
                </h3>
                <p className="text-stone-500 text-xs sm:text-sm leading-relaxed">
                  {desc}
                </p>
              </div>
            ))}
          </div>

          {/* Payment Guarantee Ribbon */}
          <div className="mt-12 pt-8 border-t border-stone-200/70 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-stone-500">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-medium text-stone-700">Official Merchant Verification:</span>
              <span>100% Safe & PCI-DSS Compliant</span>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              {['UPI (GPay / PhonePe)', 'RuPay', 'Visa / Mastercard', 'Net Banking', 'Cash on Delivery'].map((mode) => (
                <span 
                  key={mode} 
                  className="px-2.5 py-1 rounded-md bg-stone-100 border border-stone-200/80 text-stone-700 font-medium text-[11px]"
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
