import Link from 'next/link'
import { Crown, Sparkles, Gem, Sun, ArrowRight, Flame, BadgePercent } from 'lucide-react'

const MARQUEE_HIGHLIGHTS = [
  'Direct from Salem Weavers',
  'Authentic Zari Craftsmanship',
  'Insured Pan-India Express Shipping',
  'UPI & Cash on Delivery Available',
  '7-Day Easy Saree Exchange',
  'Wedding & Bridal Silk Studio',
]

const OCCASION_CARDS = [
  {
    eyebrow: 'Muhurtham & Weddings',
    title: 'Bridal Pattu Silks',
    desc: 'Heavy gold zari borders & heirloom bridal drapes',
    href: '/sarees?collection=kanchipuram',
    icon: Crown,
    gradient: 'from-[#3a0728] via-[#6d1043] to-[#26041b]',
    accent: 'text-amber-300',
    badgeBg: 'bg-amber-400/20 border-amber-300/35 text-amber-200',
  },
  {
    eyebrow: 'Festive Celebrations',
    title: 'Festive & Banarasi',
    desc: 'Lustrous woven botty & rich temple-pallu elegance',
    href: '/sarees?collection=banarasi',
    icon: Sparkles,
    gradient: 'from-[#28073d] via-[#54147a] to-[#1a0429]',
    accent: 'text-fuchsia-300',
    badgeBg: 'bg-fuchsia-400/20 border-fuchsia-300/35 text-fuchsia-200',
  },
  {
    eyebrow: 'Evening & Reception',
    title: 'Soft Kubera Pattu',
    desc: 'Featherlight silk sheen with luminous drape',
    href: '/sarees?collection=kubera-pattu',
    icon: Gem,
    gradient: 'from-[#0f173d] via-[#2b2069] to-[#120b30]',
    accent: 'text-rose-200',
    badgeBg: 'bg-rose-400/20 border-rose-300/35 text-rose-200',
  },
  {
    eyebrow: 'Workwear & Everyday',
    title: 'Pure Linen & Cotton',
    desc: 'Crisp breathable weaves crafted in Salem',
    href: '/sarees?collection=linen-cotton',
    icon: Sun,
    gradient: 'from-[#2d1a08] via-[#63380d] to-[#1f1003]',
    accent: 'text-amber-200',
    badgeBg: 'bg-amber-300/20 border-amber-300/35 text-amber-100',
  },
]

const BUDGET_RACKS = [
  {
    label: 'Everyday Value',
    price: 'Under ₹999',
    href: '/sarees?maxPrice=999',
    tag: 'Budget Pick',
  },
  {
    label: 'Smart Festive Silks',
    price: '₹1,000 – ₹1,999',
    href: '/sarees?minPrice=1000&maxPrice=1999',
    tag: 'Most Popular',
  },
  {
    label: 'Grand Bridal Zari',
    price: '₹2,000 & Above',
    href: '/sarees?minPrice=2000',
    tag: 'Heirloom Edit',
  },
  {
    label: 'Trending This Week',
    price: 'Shop Bestsellers',
    href: '/sarees?filter=bestsellers',
    tag: '4.9★ Rated',
  },
]

export default function BoutiqueShowcaseTemplate() {
  return (
    <>
      {/* ─── Royal Zari Running Marquee Strip ─── */}
      <div
        aria-label="Boutique highlights"
        className="w-full overflow-hidden bg-gradient-to-r from-[#14021e] via-[#2b053c] to-[#14021e] border-y border-amber-400/30 py-2.5 text-amber-200"
      >
        <div className="animate-zari-marquee flex items-center gap-8 text-[11px] sm:text-xs font-bold uppercase tracking-[0.18em]">
          {[...MARQUEE_HIGHLIGHTS, ...MARQUEE_HIGHLIGHTS].map((text, idx) => (
            <span key={`${text}-${idx}`} className="flex items-center gap-3 whitespace-nowrap">
              <Sparkles className="w-3 h-3 text-amber-400 flex-shrink-0" aria-hidden="true" />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* ─── Quick-Grab Audience Discovery Template (Shop by Occasion & Budget) ─── */}
      <section className="py-10 sm:py-14 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-amber-50/90 text-amber-900 border border-amber-300/70 mb-2.5">
                <Flame className="w-3.5 h-3.5 text-rose-600" />
                <span>Curated Quick-Grab Boutique</span>
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold text-stone-900 tracking-tight">
                Shop Sarees by Occasion &amp; Style
              </h2>
              <p className="text-stone-600 text-xs sm:text-sm mt-1">
                Pick your celebration and find handpicked Salem sarees tailored to your moment.
              </p>
            </div>
            <Link
              href="/sarees"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-purple-950 bg-white/85 hover:bg-amber-300 border border-amber-300/70 shadow-xs transition-colors self-start md:self-auto"
            >
              <span>Browse All Drapes</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {/* 4-Column Occasion Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {OCCASION_CARDS.map((card) => {
              const Icon = card.icon
              return (
                <Link
                  key={card.title}
                  href={card.href}
                  className={`group relative rounded-3xl p-5 sm:p-6 bg-gradient-to-br ${card.gradient} text-white border border-amber-300/25 hover:border-amber-300/70 shadow-xl shadow-purple-950/15 transition-transform duration-300 hover:-translate-y-1 flex flex-col justify-between min-h-[190px] overflow-hidden`}
                >
                  <div className="absolute -bottom-8 -right-8 w-32 h-32 rounded-full bg-amber-400/15 blur-2xl group-hover:bg-amber-400/25 transition-colors pointer-events-none" />
                  <div>
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border mb-3 ${card.badgeBg}`}>
                      <Icon className="w-3 h-3" aria-hidden="true" />
                      <span>{card.eyebrow}</span>
                    </span>
                    <h3 className="font-serif text-lg sm:text-xl font-bold leading-snug group-hover:text-amber-200 transition-colors">
                      {card.title}
                    </h3>
                    <p className="text-xs text-stone-300 mt-1.5 leading-relaxed">{card.desc}</p>
                  </div>
                  <div className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold ${card.accent}`}>
                    <span>Explore Edit</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Budget Quick-Grab Strip */}
          <div className="rounded-3xl bg-white/80 backdrop-blur-xl border border-amber-200/70 p-4 sm:p-6 shadow-[0_14px_40px_-14px_rgba(88,28,135,0.12)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-gradient-to-br from-fuchsia-700 to-amber-500 text-white flex items-center justify-center shadow-sm">
                  <BadgePercent className="w-4 h-4" />
                </span>
                <div>
                  <h3 className="font-serif text-base sm:text-lg font-bold text-stone-900">
                    Quick Budget Picks
                  </h3>
                  <p className="text-[11px] text-stone-500">One tap to shop sarees inside your comfort range</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {BUDGET_RACKS.map((rack) => (
                <Link
                  key={rack.price}
                  href={rack.href}
                  className="group flex flex-col justify-between p-3.5 sm:p-4 rounded-2xl bg-gradient-to-br from-purple-50/80 via-white to-amber-50/70 hover:from-purple-950 hover:to-fuchsia-900 border border-amber-200/80 hover:border-amber-300 transition-all duration-300 shadow-2xs"
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 group-hover:text-amber-300 transition-colors">
                      {rack.label}
                    </span>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 group-hover:bg-amber-400 group-hover:text-stone-950 transition-colors">
                      {rack.tag}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-sm sm:text-base font-extrabold text-stone-900 group-hover:text-white transition-colors">
                      {rack.price}
                    </span>
                    <ArrowRight className="w-4 h-4 text-purple-700 group-hover:text-amber-300 group-hover:translate-x-0.5 transition-all" />
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
