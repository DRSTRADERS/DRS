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
      className={`py-10 sm:py-16 relative overflow-hidden ${
        !isSaree
          ? 'bg-gradient-to-b from-transparent via-emerald-50/20 to-stone-50/40'
          : alternateBg
          ? 'bg-gradient-to-b from-white/65 via-purple-50/25 to-white/40 border-y border-purple-200/35'
          : 'bg-gradient-to-b from-white/40 via-amber-50/15 to-transparent border-y border-amber-200/30'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-10">
          <div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-2.5 border backdrop-blur-sm shadow-xs ${
              isSaree 
                ? 'bg-purple-50/90 text-purple-900 border-purple-200/70' 
                : 'bg-emerald-50/90 text-emerald-900 border-emerald-200/70'
            }`}>
              {isSaree ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>{badgeText || 'Curated Heritage Collection'}</span>
                </>
              ) : (
                <>
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{badgeText || '100% Eco-Friendly Harvest'}</span>
                </>
              )}
            </div>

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
              className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-900 hover:text-stone-950 transition-colors py-2 px-3.5 rounded-full bg-white/80 hover:bg-amber-300/60 border border-purple-200/70 shadow-xs"
            >
              <span>{viewAllLabel}</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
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
