'use client'
import Link from 'next/link'
import { useRef } from 'react'
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react'
import ProductCard from '@/components/ui/ProductCard'
import { Product } from '@/types'

interface Props {
  title: string
  products: Product[]
  theme: 'saree' | 'cocopeat'
}

export default function BestsellerCarousel({ title, products, theme }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null)

  const scroll = (dir: 'left' | 'right') => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: dir === 'left' ? -280 : 280, behavior: 'smooth' })
    }
  }

  if (products.length === 0) return null

  return (
    <section className="py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="section-title">{title}</h2>
            <p className="text-gray-500 text-sm mt-1">
              {theme === 'saree' ? 'Handpicked premium sarees loved by customers' : 'Quality cocopeat for every gardening need'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => scroll('left')} className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors hidden sm:flex"><ChevronLeft className="w-4 h-4" /></button>
            <button onClick={() => scroll('right')} className="p-2 rounded-full border border-gray-200 hover:bg-gray-50 transition-colors hidden sm:flex"><ChevronRight className="w-4 h-4" /></button>
            <Link href={theme === 'saree' ? '/sarees' : '/cocopeat'} className={`flex items-center gap-1 text-sm font-medium ${ theme === 'saree' ? 'text-saree-primary' : 'text-cocopeat-primary' } hover:underline`}>
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
        <div ref={scrollRef} className="flex gap-4 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
          {products.map((product) => (
            <div key={product.id} className="flex-shrink-0 w-48 sm:w-56 md:w-64">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
