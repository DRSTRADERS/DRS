import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'
import { CLOTHES_SUBCATEGORIES, COCONUT_SUBCATEGORIES } from '@/lib/constants'

export default function CategoryGrid() {
  return (
    <section className="pt-3 pb-8 sm:py-12 bg-white/70 border-y border-stone-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* The Two Main Category Hero Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* 1. CLOTHES SHOWCASE CARD */}
          <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-[#1a0826] via-[#2d0f3b] to-[#12051b] text-white shadow-xl flex flex-col justify-between min-h-[260px] border border-fuchsia-900/30">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/30 backdrop-blur-md">
                  Salem Textiles
                </span>
                <span className="text-xs text-fuchsia-300 font-medium">4 Subcategories</span>
              </div>
              <h3 className="font-serif text-3xl font-extrabold text-white mb-2">
                Clothes
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm max-w-sm mb-4">
                Explore handpicked pure silk sarees, comfortable daily cotton shirts, modern tailored pants, and traditional vestis.
              </p>

              {/* Subcategory Pills (No emoji icons) */}
              <div className="flex flex-wrap gap-2 mb-6">
                {CLOTHES_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/clothes?subcategory=${sub.slug}`}
                    className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/15 transition-all hover:scale-105"
                  >
                    <span>{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative z-10">
              <Link
                href="/clothes"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full saree-gradient text-white text-xs font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <span>Browse All Clothes</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* 2. COCONUT PRODUCTS SHOWCASE CARD */}
          <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-[#06241a] via-[#0b3829] to-[#041a13] text-white shadow-xl flex flex-col justify-between min-h-[260px] border border-emerald-900/30">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/20 text-emerald-200 border border-emerald-400/30 backdrop-blur-md">
                  Farm-Fresh Harvest
                </span>
                <span className="text-xs text-emerald-300 font-medium">5 Subcategories</span>
              </div>
              <h3 className="font-serif text-3xl font-extrabold text-white mb-2">
                Coconut Products
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm max-w-sm mb-4">
                100% natural, farm-harvested cocopeat blocks, loose growing powder, raw coconuts, cold-pressed oils, and biodegradable scrubbers.
              </p>

              {/* Subcategory Pills (No emoji icons) */}
              <div className="flex flex-wrap gap-2 mb-6">
                {COCONUT_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/coconut-products?subcategory=${sub.slug}`}
                    className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/15 transition-all hover:scale-105"
                  >
                    <span>{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            <div className="relative z-10">
              <Link
                href="/coconut-products"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full cocopeat-gradient text-white text-xs font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
              >
                <span>Browse All Coconut Products</span>
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

        </div>

      </div>
    </section>
  )
}
