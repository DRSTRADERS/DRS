'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { getImageUrl } from '@/lib/utils'

interface PreviewInfo {
  image: string
  startingPrice?: string
  count: number
}

interface Props {
  previews?: {
    kanchipuram?: PreviewInfo | null
    kubera?: PreviewInfo | null
    banarasi?: PreviewInfo | null
    linen?: PreviewInfo | null
  }
}

export default function CategoryGrid({ previews }: Props) {
  const collections = [
    {
      badge: 'Bridal & Heirloom',
      title: 'Kanchipuram Silk',
      href: '/sarees?collection=kanchipuram',
      preview: previews?.kanchipuram,
    },
    {
      badge: 'Festive Soft Pattu',
      title: 'Kubera Pattu',
      href: '/sarees?collection=kubera-pattu',
      preview: previews?.kubera,
    },
    {
      badge: 'Zari Brocades',
      title: 'Banarasi Silk',
      href: '/sarees?collection=banarasi',
      preview: previews?.banarasi,
    },
    {
      badge: 'Everyday Grace',
      title: 'Linen & Cotton',
      href: '/sarees?collection=linen-cotton',
      preview: previews?.linen,
    },
  ]

  return (
    <section className="py-10 sm:py-14 bg-white border-b border-stone-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7 sm:mb-9">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#4A0E1C] mb-1.5">
              Shop by Weave
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-stone-950">
              Signature Saree Collections
            </h2>
          </div>
          <Link
            href="/sarees"
            className="group self-start sm:self-auto inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#4A0E1C] hover:text-stone-950 transition-colors"
          >
            <span>View All Sarees</span>
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
          {collections.map((c) => (
            <Link
              key={c.title}
              href={c.href}
              className="group relative rounded-2xl overflow-hidden bg-[#F5F2EC] aspect-[3/4] block border border-stone-200/80 shadow-xs hover:shadow-lg transition-all duration-300"
            >
              <img
                src={getImageUrl(
                  c.preview?.image ||
                    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                )}
                alt={c.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                loading="eager"
                onError={(e) => {
                  const img = e.currentTarget as HTMLImageElement
                  img.onerror = null
                  img.src =
                    'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#240610]/90 via-[#240610]/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5 text-white">
                <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-amber-200 mb-0.5">
                  {c.badge}
                </p>
                <h3 className="font-serif text-base sm:text-xl font-bold leading-snug">
                  {c.title}
                </h3>
                <div className="mt-2 flex items-center justify-between text-[11px] sm:text-xs font-medium text-stone-200">
                  <span>
                    {c.preview?.startingPrice ? `From ${c.preview.startingPrice}` : 'Explore'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-200 group-hover:translate-x-1 transition-transform">
                    Shop <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
