import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'
import { Package } from 'lucide-react'
import Link from 'next/link'

interface Props {
  products: Product[]
  theme: 'saree' | 'cocopeat'
  activeSubcategoryName?: string
}

export default function ProductGrid({ products, theme, activeSubcategoryName }: Props) {
  if (products.length === 0) {
    const isClothes = theme === 'saree'
    const waText = encodeURIComponent(
      `Hi DRS TRADERS! I am inquiring about availability of ${activeSubcategoryName || (isClothes ? 'Clothes' : 'Coconut Products')} from your Salem store.`
    )

    return (
      <div className="text-center py-14 px-6 bg-white/70 backdrop-blur-md rounded-3xl border border-stone-200/80 shadow-xs max-w-xl mx-auto my-8">
        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${isClothes ? 'bg-purple-100 text-purple-700' : 'bg-emerald-100 text-emerald-700'}`}>
          <Package className="w-8 h-8" />
        </div>
        <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900 mb-2">
          {activeSubcategoryName ? `${activeSubcategoryName} — Refreshing Stock` : 'No products found'}
        </h3>
        <p className="text-stone-600 text-xs sm:text-sm mb-6 max-w-md mx-auto leading-relaxed">
          {activeSubcategoryName
            ? `We are currently updating our ${activeSubcategoryName} inventory direct from our Salem mills and workshops. WhatsApp our team for real-time stock, pricing, and custom order assistance.`
            : 'Try choosing another collection filter or explore our full catalog.'}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <a
            href={`https://wa.me/916374966736?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-lg transition-all hover:scale-105 active:scale-95"
          >
            <span>💬 Inquire on WhatsApp</span>
          </a>
          <Link
            href={isClothes ? '/clothes' : '/coconut-products'}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs uppercase tracking-wider transition-all"
          >
            View All {isClothes ? 'Clothes' : 'Coconut Products'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}
