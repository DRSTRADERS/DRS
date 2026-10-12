import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'
import { Package } from 'lucide-react'
import Link from 'next/link'

interface Props {
  products: Product[]
  theme: 'saree' | 'cocopeat'
}

export default function ProductGrid({ products, theme }: Props) {
  if (products.length === 0) {
    return (
      <div className="text-center py-16">
        <Package className="w-16 h-16 text-gray-200 mx-auto mb-4" />
        <h3 className="font-medium text-gray-900 mb-2">No products found</h3>
        <p className="text-gray-500 text-sm mb-4">Try different filters or browse all products</p>
        <Link href={theme === 'saree' ? '/clothes' : '/coconut-products'} className={`text-sm font-medium ${ theme === 'saree' ? 'text-saree-primary' : 'text-cocopeat-primary' } hover:underline`}>
          View all {theme === 'saree' ? 'clothes' : 'coconut products'}
        </Link>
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
