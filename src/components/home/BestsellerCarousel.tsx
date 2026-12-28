'use client'
import Link from 'next/link'
import { ArrowRight, Sparkles, Leaf } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'

interface Props {
  title: string
  subtitle?: string
  badgeText?: string
  viewAllHref?: string
  viewAllLabel?: string
  alternateBg?: boolean
  products: Product[]
  theme: 'saree' | 'cocopeat'
}

export default function BestsellerCarousel({
  title,
  subtitle,
  badgeText,
  viewAllHref = '/sarees',
  viewAllLabel = 'Explore All',
  alternateBg = false,
  products,
  theme,
}: Props) {
  const isSaree = theme === 'saree'
  const headingId = `section-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'sarees'}`

  if (!products || products.length === 0) return null

  return (
    <section
      aria-labelledby={headingId}
      className={`py-10 sm:py-16 relative ${
        !isSaree
          ? 'bg-emerald-50/20'
          : alternateBg
          ? 'bg-white/75 border-b border-stone-200/70'
          : 'bg-transparent border-b border-stone-200/60'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] mb-2 ${
              isSaree ? 'text-amber-800' : 'text-emerald-700'
            }`}>
              {isSaree
                ? badgeText || 'Curated Heritage Collection'
                : badgeText || '100% Eco-Friendly Harvest'}
            </p>

            <h2
              id={headingId}
              className="font-serif text-xl sm:text-3xl font-bold tracking-tight text-stone-900"
            >
              {title}
            </h2>
            <p className="text-stone-500 font-sans text-xs sm:text-sm md:text-base mt-1.5 max-w-2xl">
              {subtitle || 'Handwoven pure silks, radiant zari borders, and artisan cotton sarees crafted for timeless grace.'}
            </p>
          </div>

          {/* View All */}
          <div className="flex items-center gap-3 self-start md:self-auto">
            <Link 
              href={viewAllHref} 
              className="group inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-stone-900 hover:text-white transition-all duration-300 py-2.5 px-5 rounded-full bg-white hover:bg-stone-950 border border-stone-300 hover:border-stone-950 shadow-2xs"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Vertical Multi-Row Variation Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
          {products.map((product, idx) => (
            <ProductCard
              key={`${product.id}__${product.slug || idx}`}
              product={product}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
