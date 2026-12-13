'use client'
import Link from 'next/link'
import { ArrowRight, Sparkles, Leaf } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'

interface Props {
  title: string
  products: Product[]
  theme: 'saree' | 'cocopeat'
}

export default function BestsellerCarousel({ title, products, theme }: Props) {
  const isSaree = theme === 'saree'
  const viewAllHref = '/sarees'

  if (!products || products.length === 0) return null

  return (
    <section className={`py-14 sm:py-20 relative overflow-hidden ${
      isSaree 
        ? 'bg-gradient-to-b from-white/40 via-purple-50/15 to-transparent' 
        : 'bg-gradient-to-b from-transparent via-emerald-50/20 to-stone-50/40'
    }`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-12">
          <div>
            <div className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold tracking-wider uppercase mb-3 border backdrop-blur-sm shadow-xs ${
              isSaree 
                ? 'bg-purple-50/90 text-purple-900 border-purple-200/70' 
                : 'bg-emerald-50/90 text-emerald-900 border-emerald-200/70'
            }`}>
              {isSaree ? (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Curated Heritage Collection</span>
                </>
              ) : (
                <>
                  <Leaf className="w-3.5 h-3.5 text-emerald-600" />
                  <span>100% Eco-Friendly Harvest</span>
                </>
              )}
            </div>

            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
              {title}
            </h2>
            <p className="text-stone-500 font-sans text-sm sm:text-base mt-1.5 max-w-xl">
              Handwoven pure silks, radiant zari borders, and artisan cotton sarees crafted for timeless grace.
            </p>
          </div>

          {/* View All */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <Link 
              href={viewAllHref} 
              className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-stone-950 transition-colors py-2 px-3 rounded-lg hover:bg-stone-100"
            >
              <span>Explore All</span>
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
