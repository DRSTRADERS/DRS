import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'
import { Package } from 'lucide-react'
import Link from 'next/link'

interface Props {
  products: Product[]
  theme: 'saree' | 'cocopeat'
  activeSubcategoryName?: string
}

export default function ProductGrid({ products, activeSubcategoryName }: Props) {
  if (products.length === 0) {
    const waText = encodeURIComponent(
      `Hi DRS TRADERS! I am inquiring about availability of ${activeSubcategoryName || 'Silk & Designer Sarees'} from your Salem boutique.`
    )

    return (
      <div className="text-center py-14 px-6 bg-white/75 backdrop-blur-xl rounded-3xl border border-amber-200/60 shadow-sm max-w-xl mx-auto my-8">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 bg-purple-100 text-purple-700">
          <Package className="w-8 h-8" />
        </div>
        <h3 className="font-serif font-bold text-xl sm:text-2xl text-stone-900 mb-2">
          {activeSubcategoryName ? `${activeSubcategoryName} — New Loom Arrival Soon` : 'No sarees match your filter'}
        </h3>
        <p className="text-stone-600 text-xs sm:text-sm mb-6 max-w-md mx-auto leading-relaxed">
          {activeSubcategoryName
            ? `We are currently curating fresh ${activeSubcategoryName} weaves straight from our Salem weavers. Message us on WhatsApp for live drape photos and custom bridal assistance.`
            : 'Try selecting another saree weave filter or explore our complete boutique collection.'}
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
            href="/sarees"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs uppercase tracking-wider transition-all"
          >
            View All Sarees
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-6">
      {products.map((product, idx) => (
        <ProductCard key={`${product.id}__${product.slug || idx}`} product={product} />
      ))}
    </div>
  )
}
