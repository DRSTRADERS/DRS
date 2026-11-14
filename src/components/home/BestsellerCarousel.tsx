'use client'
import Link from 'next/link'
import { useRef, useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight, ArrowRight, Sparkles, Leaf } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'

interface Props {
  title: string
  products: Product[]
  theme: 'saree' | 'cocopeat'
}

export default function BestsellerCarousel({ title, products, theme }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const isSaree = theme === 'saree'
  const viewAllHref = isSaree ? '/clothes' : '/coconut-products'

  const checkScroll = () => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setCanScrollLeft(scrollLeft > 10)
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10)
  }

  useEffect(() => {
    checkScroll()
    const ref = scrollRef.current
    if (ref) {
      ref.addEventListener('scroll', checkScroll, { passive: true })
      window.addEventListener('resize', checkScroll)
      return () => {
        ref.removeEventListener('scroll', checkScroll)
        window.removeEventListener('resize', checkScroll)
      }
    }
  }, [products?.length, theme])

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = Math.max(scrollRef.current.clientWidth * 0.75, 300)
      scrollRef.current.scrollBy({
        left: dir === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      })
    }
  }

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
              {isSaree 
                ? 'Handcrafted pure silks and artisanal fabrics woven for timeless elegance.' 
                : 'High-expansion, triple-washed coconut substrate for thriving root systems.'}
            </p>
          </div>

          {/* Controls & View All */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <Link 
              href={viewAllHref} 
              className="group inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-stone-800 hover:text-stone-950 transition-colors py-2 px-3 rounded-lg hover:bg-stone-100"
            >
              <span>Explore All</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
            </Link>

            <div className="hidden sm:flex items-center gap-2 border-l border-stone-200 pl-3">
              <button 
                onClick={() => scroll('left')} 
                disabled={!canScrollLeft}
                aria-label="Previous products"
                className={`w-10 h-10 rounded-full border transition-all duration-200 flex items-center justify-center ${
                  canScrollLeft
                    ? 'border-stone-300 bg-white text-stone-800 hover:bg-stone-900 hover:text-white hover:border-stone-900 shadow-sm cursor-pointer active:scale-95'
                    : 'border-stone-200 bg-stone-100/60 text-stone-300 cursor-not-allowed'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button 
                onClick={() => scroll('right')} 
                disabled={!canScrollRight}
                aria-label="Next products"
                className={`w-10 h-10 rounded-full border transition-all duration-200 flex items-center justify-center ${
                  canScrollRight
                    ? 'border-stone-300 bg-white text-stone-800 hover:bg-stone-900 hover:text-white hover:border-stone-900 shadow-sm cursor-pointer active:scale-95'
                    : 'border-stone-200 bg-stone-100/60 text-stone-300 cursor-not-allowed'
                }`}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Carousel Track with Gradient Fades */}
        <div className="relative">
          {/* Subtle Right Edge Fade Indicator */}
          {canScrollRight && (
            <div className="hidden md:block pointer-events-none absolute right-0 top-0 bottom-6 w-16 bg-gradient-to-l from-[#FAF9F6] to-transparent z-10" />
          )}
          {canScrollLeft && (
            <div className="hidden md:block pointer-events-none absolute left-0 top-0 bottom-6 w-16 bg-gradient-to-r from-[#FAF9F6] to-transparent z-10" />
          )}

          <div 
            ref={scrollRef} 
            className="flex gap-4 sm:gap-6 overflow-x-auto pb-6 pt-1 scroll-smooth snap-x snap-mandatory scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {products.map((product) => (
              <div 
                key={product.id} 
                className="flex-shrink-0 w-[240px] sm:w-[270px] lg:w-[290px] snap-start"
              >
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
