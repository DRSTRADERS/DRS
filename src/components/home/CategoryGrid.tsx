'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles, Crown, Gem } from 'lucide-react'
import { getImageUrl } from '@/lib/utils'

interface PreviewInfo {
  image: string
  startingPrice?: string
  count: number
}

interface Props {
  previews?: {
    kanchipuram?: PreviewInfo | null
    festive?: PreviewInfo | null
    linen?: PreviewInfo | null
  }
}

export default function CategoryGrid({ previews }: Props) {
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
      preview: previews?.kanchipuram,
      bg: 'from-[#22062e] via-[#3d0a4c] to-[#170421]',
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
      preview: previews?.festive,
      bg: 'from-[#2f081e] via-[#510e33] to-[#1a0511]',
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
      preview: previews?.linen,
      bg: 'from-[#1a0e33] via-[#2e165b] to-[#110824]',
    },
  ]

  return (
    <section className="py-10 sm:py-16 bg-gradient-to-b from-white/75 to-[#FAF8F5] border-b border-stone-200/70">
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
            className="group self-start sm:self-auto inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-purple-900 hover:text-amber-700 transition-colors"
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
                className={`group scroll-reveal-item relative rounded-3xl overflow-hidden p-5 sm:p-6 bg-gradient-to-br ${c.bg} text-white shadow-xl shadow-purple-950/15 flex flex-col justify-between min-h-[260px] sm:min-h-[285px] border border-amber-300/20 hover:border-amber-300/60 transition-all duration-300 hover:-translate-y-1 ${
                  idx === 2 ? 'sm:col-span-2 lg:col-span-1' : ''
                }`}
              >
                <div className="relative z-10">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div className="min-w-0">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 mb-3">
                        <Icon className="w-3.5 h-3.5 text-amber-300" />
                        <span>{c.badge}</span>
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-bold leading-snug text-white">{c.title}</h3>
                    </div>
                    {c.preview?.image ? (
                      <Link
                        href={c.href}
                        className="relative w-16 h-20 sm:w-20 sm:h-24 rounded-2xl overflow-hidden border border-amber-300/40 bg-white/10 flex-shrink-0 shadow-lg group-hover:scale-105 transition-transform duration-300"
                      >
                        <img
                          src={getImageUrl(c.preview.image)}
                          alt={c.title}
                          className="w-full h-full object-cover object-top"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement
                            img.onerror = null
                            img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80'
                          }}
                        />
                        {c.preview.startingPrice && (
                          <span className="absolute inset-x-0 bottom-0 bg-stone-950/80 text-amber-200 text-[9px] font-bold text-center py-0.5">
                            {c.preview.startingPrice}+
                          </span>
                        )}
                      </Link>
                    ) : (
                      <span className="font-serif text-xs text-white/35 tracking-widest">{c.index}</span>
                    )}
                  </div>
                  <p className="text-stone-200/90 text-xs sm:text-sm leading-relaxed">{c.desc}</p>
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {c.tags.map((tag) => (
                      <Link
                        key={tag.label}
                        href={tag.href}
                        className="px-2.5 py-1 rounded-full text-[11px] font-medium bg-white/[0.1] hover:bg-amber-300 hover:text-stone-950 text-stone-100 border border-white/15 transition-colors"
                      >
                        {tag.label}
                      </Link>
                    ))}
                  </div>
                </div>
                <div className="relative z-10 mt-5 pt-4 border-t border-white/15">
                  <Link
                    href={c.href}
                    className="group/cta inline-flex items-center justify-between w-full text-xs sm:text-sm font-semibold text-amber-200 hover:text-white transition-colors"
                  >
                    <span>{c.cta}</span>
                    <span className="w-8 h-8 rounded-full bg-amber-300 text-stone-950 group-hover/cta:bg-white flex items-center justify-center transition-all duration-300 shadow-sm">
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
