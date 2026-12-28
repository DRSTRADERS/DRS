import Link from 'next/link'
import { ArrowRight, Sparkles, Crown, Gem } from 'lucide-react'

export default function CategoryGrid() {
  const collections = [
    {
      index: '01',
      badge: 'Bridal & Heirloom',
      title: 'Kanchipuram & Semi Kanchivaram',
      desc: 'Radiant zari korvai borders, bridal weaves, and celebratory party silk sarees straight from master looms.',
      tags: [
        { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
        { label: 'Party Wear Silks', href: '/sarees?collection=kanchipuram' },
      ],
      href: '/sarees?collection=kanchipuram',
      cta: 'Explore Kanchipuram',
      icon: Crown,
      bg: 'from-[#180822] via-[#260b35] to-[#120519]',
    },
    {
      index: '02',
      badge: 'Festive Soft Pattu',
      title: 'Banarasi & Kubera Pattu',
      desc: 'Lush Banarasi semi-katan brocades and feather-soft Kubera Pattu sarees with luminous temple borders.',
      tags: [
        { label: 'Banarasi Silk', href: '/sarees?collection=banarasi' },
        { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
      ],
      href: '/sarees?collection=kubera-pattu',
      cta: 'Shop Festive Weaves',
      icon: Gem,
      bg: 'from-[#220917] via-[#340d23] to-[#15050e]',
    },
    {
      index: '03',
      badge: 'Everyday Grace',
      title: 'Linen & Pure Cotton Sarees',
      desc: 'Breathable, crisp Salem linen cotton sarees crafted for effortless elegance at work or casual gatherings.',
      tags: [
        { label: 'Linen Cotton', href: '/sarees?collection=linen-cotton' },
        { label: 'All Sarees', href: '/sarees' },
      ],
      href: '/sarees?collection=linen-cotton',
      cta: 'Browse Cotton & Linen',
      icon: Sparkles,
      bg: 'from-[#140d26] via-[#1f133b] to-[#0e081a]',
    },
  ]

  return (
    <section className="py-10 sm:py-16 bg-white/60 backdrop-blur-sm border-b border-stone-200/70">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-amber-800 mb-2">
              Curated Boutique Collections
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
              Signature Saree Craftsmanship
            </h2>
          </div>
          <Link
            href="/sarees"
            className="group self-start sm:self-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-stone-800 hover:text-purple-900 transition-colors"
          >
            <span>View Full Catalog</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {collections.map((c, idx) => {
            const Icon = c.icon
            return (
              <div
                key={c.title}
                className={`group scroll-reveal-item relative rounded-2xl overflow-hidden p-6 sm:p-7 bg-gradient-to-br ${c.bg} text-white shadow-lg shadow-stone-950/10 flex flex-col justify-between min-h-[250px] sm:min-h-[270px] border border-white/10 hover:border-amber-300/40 transition-all duration-300 hover:-translate-y-1 ${
                  idx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-center justify-between gap-3 mb-5">
                    <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-amber-200/90">
                      <Icon className="w-3.5 h-3.5 text-amber-300" />
                      <span>{c.badge}</span>
                    </span>
                    <span className="font-serif text-xs text-white/35 tracking-widest">{c.index}</span>
                  </div>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-white">{c.title}</h3>
                  <p className="text-stone-300/90 text-xs sm:text-sm mt-2.5 leading-relaxed">{c.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {c.tags.map((tag) => (
                      <Link
                        key={tag.label}
                        href={tag.href}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.07] hover:bg-amber-300 hover:text-stone-950 text-stone-200 border border-white/15 transition-colors"
                      >
                        {tag.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 mt-6 pt-4 border-t border-white/10">
                  <Link
                    href={c.href}
                    className="group/cta inline-flex items-center justify-between w-full text-xs sm:text-sm font-semibold text-amber-200 hover:text-white transition-colors"
                  >
                    <span>{c.cta}</span>
                    <span className="w-8 h-8 rounded-full bg-white/10 group-hover/cta:bg-amber-400 group-hover/cta:text-stone-950 flex items-center justify-center transition-all duration-300">
                      <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5" />
                    </span>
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
