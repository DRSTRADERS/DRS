import Link from 'next/link'
import { ArrowRight, Sparkles, Crown, Gem } from 'lucide-react'

export default function CategoryGrid() {
  const collections = [
    {
      badge: 'Royal Heritage Silk',
      title: 'Kanchipuram & Semi Kanchivaram',
      desc: 'Radiant zari korvai borders, bridal weaves, and celebratory party silk sarees straight from master looms.',
      tags: [
        { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
        { label: 'Party Wear Silks', href: '/sarees?collection=kanchipuram' },
      ],
      href: '/sarees?collection=kanchipuram',
      cta: 'Explore Kanchipuram',
      icon: Crown,
      bg: 'from-[#22052d] via-[#410b4d] to-[#170321]',
      border: 'border-amber-400/35 hover:border-amber-300/70',
      glow: 'bg-fuchsia-500/20',
      accentText: 'text-amber-300',
      ctaStyle: 'saree-gradient',
    },
    {
      badge: 'Festive & Soft Pattu',
      title: 'Banarasi & Kubera Pattu',
      desc: 'Lush Banarasi botty semi-katan brocades and feather-soft Kubera Pattu sarees with luminous temple borders.',
      tags: [
        { label: 'Banarasi Silk', href: '/sarees?collection=banarasi' },
        { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
      ],
      href: '/sarees?collection=kubera-pattu',
      cta: 'Shop Festive Weaves',
      icon: Gem,
      bg: 'from-[#2a061c] via-[#580c2f] to-[#1a0312]',
      border: 'border-rose-300/35 hover:border-amber-300/70',
      glow: 'bg-amber-400/20',
      accentText: 'text-rose-200',
      ctaStyle: 'bg-gradient-to-r from-rose-600 via-pink-600 to-amber-600',
    },
    {
      badge: 'Everyday Grace & Elegance',
      title: 'Linen & Pure Cotton Sarees',
      desc: 'Breathable, crisp Salem linen cotton sarees crafted for effortless elegance at work or casual gatherings.',
      tags: [
        { label: 'Linen Cotton', href: '/sarees?collection=linen-cotton' },
        { label: 'All Sarees', href: '/sarees' },
      ],
      href: '/sarees?collection=linen-cotton',
      cta: 'Browse Cotton & Linen',
      icon: Sparkles,
      bg: 'from-[#170936] via-[#311161] to-[#0f0524]',
      border: 'border-purple-300/35 hover:border-amber-300/70',
      glow: 'bg-purple-400/20',
      accentText: 'text-purple-200',
      ctaStyle: 'bg-gradient-to-r from-purple-600 via-fuchsia-600 to-amber-500',
    },
  ]

  return (
    <section className="pt-4 pb-10 sm:py-14 bg-white/40 backdrop-blur-md border-y border-amber-200/45">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest bg-purple-50 text-purple-900 border border-purple-200/80 mb-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Curated Boutique Collections</span>
          </span>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
            Signature Saree Craftsmanship
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {collections.map((c, idx) => {
            const Icon = c.icon
            return (
              <div
                key={c.title}
                className={`group silk-sheen-card scroll-reveal-item relative rounded-3xl overflow-hidden p-5 sm:p-7 bg-gradient-to-br ${c.bg} text-white shadow-2xl shadow-purple-950/20 flex flex-col justify-between min-h-[250px] sm:min-h-[270px] border ${c.border} ${
                  idx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className={`absolute -top-10 -right-10 w-52 h-52 ${c.glow} rounded-full blur-3xl pointer-events-none`} />
                <div className="relative z-10">
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/10 ${c.accentText} border border-white/15 mb-4`}>
                    <Icon className="w-3.5 h-3.5 text-amber-300" />
                    <span>{c.badge}</span>
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug">{c.title}</h3>
                  <p className="text-stone-300 text-xs sm:text-sm mt-2 leading-relaxed">{c.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {c.tags.map((tag) => (
                      <Link
                        key={tag.label}
                        href={tag.href}
                        className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 hover:bg-amber-400 hover:text-stone-950 text-stone-200 border border-white/15 transition-colors"
                      >
                        {tag.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 mt-6">
                  <Link
                    href={c.href}
                    className={`group/cta inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white ${c.ctaStyle} shadow-lg hover:scale-105 active:scale-95 transition-transform duration-300`}
                  >
                    <span>{c.cta}</span>
                    <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover/cta:translate-x-1" />
                  </Link>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
