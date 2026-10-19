import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight, Sparkles, Layers } from 'lucide-react'
import { CLOTHES_SUBCATEGORIES, COCONUT_SUBCATEGORIES } from '@/lib/constants'

const subcategoryCards = [
  // Clothes subcategories
  {
    title: 'Shirt',
    category: 'Clothes',
    desc: 'Casual & Formal Cotton Shirts',
    image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80',
    href: '/clothes?subcategory=shirt',
    theme: 'clothes',
    icon: '👔',
  },
  {
    title: 'Saree',
    category: 'Clothes',
    desc: 'Pure Silk, Kanchipuram & Cotton Sarees',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80',
    href: '/clothes?subcategory=saree',
    theme: 'clothes',
    icon: '✨',
  },
  {
    title: 'Pant',
    category: 'Clothes',
    desc: 'Tailored Comfort Pants & Trousers',
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=600&q=80',
    href: '/clothes?subcategory=pant',
    theme: 'clothes',
    icon: '👖',
  },
  {
    title: 'Vesti',
    category: 'Clothes',
    desc: 'Traditional Salem Pure Cotton & Silk Dhotis',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600&q=80',
    href: '/clothes?subcategory=vesti',
    theme: 'clothes',
    icon: '🥻',
  },

  // Coconut Products subcategories
  {
    title: 'Cocopeat Bricks',
    category: 'Coconut Products',
    desc: 'Compressed 5kg, 10kg & 20kg Expanding Bricks',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
    href: '/coconut-products?subcategory=cocopeat-bricks',
    theme: 'coconut',
    icon: '🧱',
  },
  {
    title: 'Cocopeat Powder',
    category: 'Coconut Products',
    desc: 'Fine De-fibred Soil Conditioner & Booster',
    image: 'https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?w=600&q=80',
    href: '/coconut-products?subcategory=cocopeat-powder',
    theme: 'coconut',
    icon: '🌱',
  },
  {
    title: 'Coconut',
    category: 'Coconut Products',
    desc: 'Farm Fresh Salem Natural Coconuts',
    image: 'https://images.unsplash.com/photo-1544376798-89aa6b82c6cd?w=600&q=80',
    href: '/coconut-products?subcategory=coconut',
    theme: 'coconut',
    icon: '🥥',
  },
  {
    title: 'Coconut Oil',
    category: 'Coconut Products',
    desc: 'Pure Cold Pressed Wood-Chekku Virgin Oil',
    image: 'https://images.unsplash.com/photo-1608248597359-002d13774640?w=600&q=80',
    href: '/coconut-products?subcategory=coconut-oil',
    theme: 'coconut',
    icon: '🪔',
  },
  {
    title: 'Coconut Scrubber',
    category: 'Coconut Products',
    desc: '100% Biodegradable Coir Scrubbers',
    image: 'https://images.unsplash.com/photo-1584992236310-6edddc08acff?w=600&q=80',
    href: '/coconut-products?subcategory=coconut-scrubber',
    theme: 'coconut',
    icon: '🧽',
  },
]

export default function CategoryGrid() {
  return (
    <section className="py-12 sm:py-16 bg-white/70 border-y border-stone-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-widest text-purple-700 bg-purple-50 px-3 py-1 rounded-full border border-purple-200">
                DRS TRADERS Catalog
              </span>
              <span className="text-[11px] font-bold uppercase tracking-widest text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                2 Core Categories
              </span>
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
              Shop by Category & Subcategory
            </h2>
          </div>
          <p className="text-stone-500 text-sm max-w-md">
            Explore authentic Clothes handwoven in Salem, and 100% natural, farm-sourced Coconut agricultural products.
          </p>
        </div>

        {/* The Two Main Category Hero Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          
          {/* 1. CLOTHES SHOWCASE CARD */}
          <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 bg-gradient-to-br from-[#1a0826] via-[#2d0f3b] to-[#12051b] text-white shadow-xl flex flex-col justify-between min-h-[260px] border border-fuchsia-900/30">
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-fuchsia-500/20 text-fuchsia-200 border border-fuchsia-400/30 backdrop-blur-md">
                  👗 Primary Category 1
                </span>
                <span className="text-xs text-fuchsia-300 font-medium">4 Subcategories</span>
              </div>
              <h3 className="font-serif text-3xl font-extrabold text-white mb-2">
                Clothes
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm max-w-sm mb-4">
                Explore handpicked pure silk sarees, comfortable daily cotton shirts, modern tailored pants, and traditional vestis.
              </p>

              {/* Subcategory Pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {CLOTHES_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/clothes?subcategory=${sub.slug}`}
                    className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/15 transition-all hover:scale-105"
                  >
                    <span>{sub.icon} {sub.name}</span>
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
                  🥥 Primary Category 2
                </span>
                <span className="text-xs text-emerald-300 font-medium">5 Subcategories</span>
              </div>
              <h3 className="font-serif text-3xl font-extrabold text-white mb-2">
                Coconut Products
              </h3>
              <p className="text-stone-300 text-xs sm:text-sm max-w-sm mb-4">
                100% natural, farm-harvested cocopeat blocks, loose growing powder, raw coconuts, cold-pressed oils, and biodegradable scrubbers.
              </p>

              {/* Subcategory Pills */}
              <div className="flex flex-wrap gap-2 mb-6">
                {COCONUT_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/coconut-products?subcategory=${sub.slug}`}
                    className="px-3 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold backdrop-blur-sm border border-white/15 transition-all hover:scale-105"
                  >
                    <span>{sub.icon} {sub.name}</span>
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

        {/* Subcategories Grid */}
        <div className="mb-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-4">
            Explore All Subcategories
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {subcategoryCards.map((cat) => (
              <Link 
                key={cat.title} 
                href={cat.href} 
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-stone-900 shadow-sm hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                {/* Image */}
                <Image 
                  src={cat.image} 
                  alt={cat.title} 
                  fill 
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-80 group-hover:opacity-90"
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                />

                {/* Scrim */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10 group-hover:from-black/90 transition-colors" />

                {/* Badge */}
                <div className="absolute top-3 left-3">
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider backdrop-blur-md border ${
                    cat.theme === 'clothes' 
                      ? 'bg-purple-950/80 text-amber-200 border-amber-300/30' 
                      : 'bg-emerald-950/80 text-emerald-200 border-emerald-400/30'
                  }`}>
                    {cat.icon} {cat.category}
                  </span>
                </div>

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-3.5 sm:p-4">
                  <h3 className="font-serif font-bold text-sm sm:text-base text-white group-hover:text-amber-200 transition-colors">
                    {cat.title}
                  </h3>
                  <p className="text-stone-300 text-[11px] leading-tight line-clamp-2 mt-0.5">
                    {cat.desc}
                  </p>
                  <div className="mt-2 flex items-center gap-1 text-[10px] font-bold text-amber-300 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                    <span>Shop Now</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>

      </div>
    </section>
  )
}
