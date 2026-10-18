import Link from 'next/link'
import Image from 'next/image'
import { ArrowUpRight } from 'lucide-react'

const categories = [
  { 
    title: 'Silk Sarees', 
    subtitle: 'Kanchipuram & Banarasi',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=85', 
    href: '/clothes?subcategory=silk', 
    badge: 'Artisan Zari',
    badgeColor: 'bg-purple-900/80 text-amber-200 border-amber-300/30'
  },
  { 
    title: 'Cotton & Daily Wear', 
    subtitle: 'Salem Breathable Cottons',
    image: 'https://images.unsplash.com/photo-1617627143233-4bff9d8c2c8e?w=600&q=85', 
    href: '/clothes?subcategory=cotton', 
    badge: 'Everyday Comfort',
    badgeColor: 'bg-stone-900/80 text-stone-200 border-stone-400/30'
  },
  { 
    title: 'Designer Festive', 
    subtitle: 'Embellished Party Edit',
    image: 'https://images.unsplash.com/photo-1600359753938-87d54fb8f2b3?w=600&q=85', 
    href: '/clothes?subcategory=designer', 
    badge: 'Special Occasions',
    badgeColor: 'bg-purple-950/80 text-purple-200 border-purple-400/30'
  },
  { 
    title: 'Cocopeat 5kg Block', 
    subtitle: 'Expands to 75 Litres',
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=85', 
    href: '/coconut-products?subcategory=5kg', 
    badge: 'Home Gardens',
    badgeColor: 'bg-emerald-950/80 text-emerald-200 border-emerald-400/30'
  },
]

export default function CategoryGrid() {
  return (
    <section className="py-12 sm:py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-widest text-amber-700 bg-amber-50 px-3 py-1 rounded-full border border-amber-200/70 inline-block mb-2">
              Featured Categories
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-stone-900">
              Curated Collections
            </h2>
          </div>
          <p className="text-stone-500 text-sm max-w-md">
            Explore handcrafted Salem textiles and 100% natural, triple-washed agricultural coco substrates.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {categories.map((cat) => (
            <Link 
              key={cat.title} 
              href={cat.href} 
              className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-stone-900 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
            >
              {/* Background Image */}
              <Image 
                src={cat.image} 
                alt={cat.title} 
                fill 
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-105 opacity-85 group-hover:opacity-95"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/10 group-hover:from-black/90 transition-colors" />

              {/* Badge */}
              <div className="absolute top-4 left-4">
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-semibold tracking-wider uppercase backdrop-blur-md border ${cat.badgeColor}`}>
                  {cat.badge}
                </span>
              </div>

              {/* Action Corner Icon */}
              <div className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 -translate-y-1 group-hover:translate-y-0 transition-all duration-300">
                <ArrowUpRight className="w-4 h-4" />
              </div>

              {/* Content at Bottom */}
              <div className="absolute bottom-0 left-0 right-0 p-5">
                <h3 className="font-serif font-bold text-lg text-white group-hover:text-amber-200 transition-colors">
                  {cat.title}
                </h3>
                <p className="text-stone-300 text-xs mt-1">
                  {cat.subtitle}
                </p>
                <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-amber-300 uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span>Shop Collection</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
