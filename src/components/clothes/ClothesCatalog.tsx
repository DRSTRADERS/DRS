'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter, usePathname, useSearchParams } from 'next/navigation'
import ProductGrid from '@/components/product/ProductGrid'
import { normalizeClothesSubcategory, getCanonicalClothesSubcategory } from '@/lib/constants'

interface ClothesCatalogProps {
  initialProducts: any[]
  bannerImg: string
  bannerTitle?: string | null
  initialSubcategory?: string
}

export default function ClothesCatalog({
  initialProducts,
  bannerImg,
  bannerTitle,
  initialSubcategory = '',
}: ClothesCatalogProps) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const currentUrlSub = normalizeClothesSubcategory(
    searchParams?.get('subcategory') || initialSubcategory || ''
  )
  const [activeSub, setActiveSub] = useState<string>(currentUrlSub)

  // Keep activeSub in sync whenever searchParams changes (e.g. Header dropdown links or external navigation)
  useEffect(() => {
    const urlSub = normalizeClothesSubcategory(searchParams?.get('subcategory') || '')
    setActiveSub(urlSub)
  }, [searchParams])

  // Synchronize with browser Back and Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const popSub = normalizeClothesSubcategory(urlParams.get('subcategory') || '')
        setActiveSub(popSub)
      } catch (err) {
        console.error('popstate handling error:', err)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const filters = [
    { label: 'All Clothes', value: '' },
    { label: 'Shirt', value: 'shirt' },
    { label: 'Saree', value: 'saree' },
    { label: 'Pant', value: 'pant' },
    { label: 'Vesti', value: 'vesti' },
  ]

  const handleSelectSub = (val: string) => {
    const canonical = normalizeClothesSubcategory(val)
    // 1. Instant 0ms state update (immediate UI response)
    setActiveSub(canonical)

    // 2. Build updated query URL and update Next.js router
    const params = new URLSearchParams(searchParams ? searchParams.toString() : '')
    if (canonical) {
      params.set('subcategory', canonical)
    } else {
      params.delete('subcategory')
    }
    const qs = params.toString()
    const targetUrl = qs ? `${pathname}?${qs}` : pathname

    router.replace(targetUrl, { scroll: false })
  }

  const searchQuery = (searchParams?.get('search') || searchParams?.get('q') || '').trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    let list = initialProducts

    if (activeSub) {
      list = list.filter((p) => getCanonicalClothesSubcategory(p) === activeSub)
    }

    if (searchQuery) {
      list = list.filter((p) => {
        const titleMatch = p.title?.toLowerCase().includes(searchQuery)
        const descMatch = p.description?.toLowerCase().includes(searchQuery)
        const subMatch = p.subcategory?.toLowerCase().includes(searchQuery)
        const tags = Array.isArray(p.tags)
          ? p.tags.join(' ').toLowerCase()
          : typeof p.tags === 'string'
          ? p.tags.toLowerCase()
          : ''
        const tagMatch = tags.includes(searchQuery)
        return titleMatch || descMatch || subMatch || tagMatch
      })
    }

    return list
  }, [initialProducts, activeSub, searchQuery])

  const activeLabel = filters.find((f) => f.value.toLowerCase() === activeSub && f.value !== '')?.label

  return (
    <main className="min-h-screen">
      {/* Clothes Hero Banner */}
      <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#2a060b]">
        <img
          src={bannerImg}
          alt={bannerTitle || 'DRS Traders Clothes Collection'}
          className="w-full h-full object-cover object-center block"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
        <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
          <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'Product' : 'Products'} · Pan-India Express Delivery
          </p>
        </div>
      </div>

      {/* Filter Navigation Bar (Horizontal Swipeable Pills with instant 0ms switching) */}
      <div className="sticky top-[94px] lg:top-[80px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
            {filters.map((f) => {
              const isSelected = activeSub === f.value.toLowerCase()
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => handleSelectSub(f.value)}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-purple-900 text-white shadow-md shadow-purple-900/25 scale-[1.02]'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span>{f.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Product Grid Area */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ProductGrid
          products={filteredProducts as any}
          theme="saree"
          activeSubcategoryName={activeLabel}
        />
      </div>
    </main>
  )
}
