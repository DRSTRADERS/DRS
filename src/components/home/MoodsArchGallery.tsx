'use client'

import Link from 'next/link'
import { getImageUrl, formatPrice, parseJSON } from '@/lib/utils'
import { Product } from '@/types'

interface Props {
  products: Product[]
}

const MOOD_META = [
  { mood: 'Sindoor Red', fallbackCollection: 'kanchipuram', tint: 'from-[#4A0E1C]/80' },
  { mood: 'Temple Gold', fallbackCollection: 'kanchipuram', tint: 'from-[#704209]/80' },
  { mood: 'Royal Plum', fallbackCollection: 'kubera-pattu', tint: 'from-[#3B0740]/80' },
  { mood: 'Festive Amber', fallbackCollection: 'banarasi', tint: 'from-[#6B2D0B]/80' },
  { mood: 'Midnight Zari', fallbackCollection: 'banarasi', tint: 'from-[#1C1220]/80' },
  { mood: 'Emerald Loom', fallbackCollection: 'linen-cotton', tint: 'from-[#0B3B2E]/80' },
]

export default function MoodsArchGallery({ products }: Props) {
  const moodCards = MOOD_META.map((meta, idx) => {
    const product = products[idx % Math.max(products.length, 1)]
    const imgs = product ? parseJSON<string[]>(product.images, []) : []
    return {
      ...meta,
      product,
      image: imgs[0] || 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
      href: product ? `/products/${product.slug}` : `/sarees?collection=${meta.fallbackCollection}`,
      title: product?.title || meta.mood,
      price: product?.price,
    }
  })

  if (!products.length) return null

  return (
    <section
      aria-labelledby="six-moods-heading"
      className="py-12 sm:py-16 bg-white border-b border-stone-200/80"
    >
      {/* Normalized objectBoundingBox Mughal Arch ClipPath */}
      <svg width="0" height="0" className="absolute pointer-events-none" aria-hidden="true">
        <defs>
          <clipPath id="drs-mughal-arch-clip" clipPathUnits="objectBoundingBox">
            <path d="M 0 1 L 0 0.28 Q 0.05 0.19 0.13 0.17 Q 0.18 0.09 0.29 0.08 Q 0.40 0.03 0.5 0.01 Q 0.60 0.03 0.71 0.08 Q 0.82 0.09 0.87 0.17 Q 0.95 0.19 1 0.28 L 1 1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8 sm:mb-10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A0E1C] mb-1.5">
              Curated Color Stories
            </p>
            <h2
              id="six-moods-heading"
              className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-stone-950"
            >
              Six Moods.{' '}
              <span className="text-[#B8860B]">Timeless Drapes</span>
            </h2>
          </div>
          <Link
            href="/sarees"
            className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A0E1C] hover:text-[#B8860B] transition-colors self-start sm:self-auto"
          >
            Explore All Moods →
          </Link>
        </div>

        {/* 6-Up Desktop / 2-Col Mobile Mughal Arch Portrait Row */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 sm:gap-4">
          {moodCards.map((card, i) => (
            <Link
              key={`${card.mood}-${i}`}
              href={card.href}
              className="group relative flex flex-col items-center text-center focus:outline-none"
            >
              <div
                className="relative w-full aspect-[3/4] overflow-hidden bg-[#F4EFE8] shadow-md group-hover:shadow-xl transition-all duration-500 group-hover:-translate-y-1.5"
                style={{ clipPath: 'url(#drs-mughal-arch-clip)' }}
              >
                <img
                  src={getImageUrl(card.image)}
                  alt={card.title}
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                  loading="lazy"
                  onError={(e) => {
                    const img = e.currentTarget as HTMLImageElement
                    img.onerror = null
                    img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                  }}
                />
                {/* Arch Inner Gold Rim Overlay */}
                <svg
                  viewBox="0 0 100 133.33"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M 1 132.33 L 1 37.33 Q 5 25.33 13 22.66 Q 18 12 29 10.66 Q 40 4 50 1.33 Q 60 4 71 10.66 Q 82 12 87 22.66 Q 95 25.33 99 37.33 L 99 132.33 Z"
                    fill="none"
                    stroke="rgba(212,175,55,0.6)"
                    strokeWidth="1.2"
                  />
                </svg>

                <div className={`absolute inset-x-0 bottom-0 pt-10 pb-2.5 px-2 bg-gradient-to-t ${card.tint} via-black/35 to-transparent text-white`}>
                  <p className="text-[11px] font-bold tracking-wide uppercase text-amber-200 leading-tight">
                    {card.mood}
                  </p>
                  {card.price && (
                    <p className="text-[11px] font-semibold text-white/95 mt-0.5">
                      {formatPrice(card.price)}
                    </p>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
