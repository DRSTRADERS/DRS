'use client'

import { useState, useEffect, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import ProductGrid from '@/components/product/ProductGrid'
import { normalizeCoconutSubcategory, getCanonicalCoconutSubcategory } from '@/lib/constants'

interface CoconutCatalogProps {
  initialProducts: any[]
  bannerImg?: string | null
  bannerTitle?: string | null
  initialSubcategory?: string
}

export default function CoconutCatalog({
  initialProducts,
  bannerImg,
  bannerTitle,
  initialSubcategory = '',
}: CoconutCatalogProps) {
  const searchParams = useSearchParams()
  const [activeSub, setActiveSub] = useState<string>(() =>
    normalizeCoconutSubcategory(initialSubcategory || searchParams?.get('subcategory') || '')
  )

  // Synchronize when searchParams changes (e.g. user clicks Header dropdown or external link)
  useEffect(() => {
    const paramVal = searchParams?.get('subcategory')
    const canonical = normalizeCoconutSubcategory(paramVal || '')
    setActiveSub(canonical)
  }, [searchParams])

  // Synchronize with browser Back and Forward buttons (popstate)
  useEffect(() => {
    const handlePopState = () => {
      try {
        const urlParams = new URLSearchParams(window.location.search)
        const currentSub = normalizeCoconutSubcategory(urlParams.get('subcategory') || '')
        setActiveSub(currentSub)
      } catch (err) {
        console.error('popstate handling error:', err)
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const filters = [
    { label: 'All Coconut Products', value: '' },
    { label: 'Cocopeat Bricks', value: 'cocopeat-bricks' },
    { label: 'Cocopeat Powder', value: 'cocopeat-powder' },
    { label: 'Coconut', value: 'coconut' },
    { label: 'Coconut Oil', value: 'coconut-oil' },
    { label: 'Coconut Scrubber', value: 'coconut-scrubber' },
  ]

  const handleSelectSub = (val: string) => {
    const canonical = normalizeCoconutSubcategory(val)
    setActiveSub(canonical)

    try {
      const url = new URL(window.location.href)
      if (canonical) {
        url.searchParams.set('subcategory', canonical)
      } else {
        url.searchParams.delete('subcategory')
      }
      window.history.pushState({ subcategory: canonical }, '', url.toString())
    } catch (e) {
      console.error('History pushState error:', e)
    }
  }

  const searchQuery = (searchParams?.get('search') || searchParams?.get('q') || '').trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    let list = initialProducts

    if (activeSub) {
      list = list.filter((p) => getCanonicalCoconutSubcategory(p) === activeSub)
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
      {bannerImg ? (
        <div className="relative w-full h-[180px] xs:h-[220px] sm:h-[280px] md:h-[340px] lg:h-[380px] overflow-hidden bg-[#14532D]">
          <img
            src={bannerImg}
            alt={bannerTitle || 'Coconut Products'}
            className="w-full h-full object-cover object-center block"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-3 sm:bottom-4 md:bottom-6 left-0 right-0 flex justify-center z-10">
            <p className="text-white text-[10px] sm:text-xs md:text-sm font-medium bg-black/50 px-3 sm:px-4 py-1 sm:py-1.5 rounded-full backdrop-blur-md shadow-lg border border-white/20">
              Sourced from Salem, Tamil Nadu · {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'Product' : 'Products'} · Pan-India Delivery
            </p>
          </div>
        </div>
      ) : (
        <div className="relative h-44 sm:h-60 overflow-hidden bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900">
          <div className="relative z-10 h-full flex flex-col items-center justify-center text-center px-4">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-2">
              100% Farm Fresh & Organic
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-white mb-2">
              Coconut Products
            </h1>
            <p className="text-white/80 text-xs sm:text-sm max-w-xl">
              Cocopeat Bricks, Cocopeat Powder, Fresh Coconuts, Pure Cold-Pressed Oil & Eco Coir Scrubbers
            </p>
          </div>
        </div>
      )}

      {/* Filter Navigation Bar (Horizontal Swipeable Pills with instant 0ms switching) */}
      <div className="sticky top-[94px] lg:top-[80px] z-30 bg-white/95 backdrop-blur-md border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
            {filters.map((f) => {
              const isSelected = activeSub === f.value.toLowerCase()
              return (
                <Link
                  key={f.value}
                  href={f.value ? `/coconut-products?subcategory=${f.value}` : '/coconut-products'}
                  onClick={(e) => {
                    e.preventDefault()
                    handleSelectSub(f.value)
                  }}
                  className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/25 scale-[1.02]'
                      : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                  }`}
                >
                  <span>{f.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>

      {/* Product Grid Area */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 sm:py-8">
        <ProductGrid
          products={filteredProducts as any}
          theme="cocopeat"
          activeSubcategoryName={activeLabel}
        />

        {/* Wholesale Bulk Order Banner */}
        <div className="mt-12 sm:mt-14 rounded-3xl overflow-hidden shadow-xl border border-emerald-900/30">
          <div className="bg-gradient-to-r from-emerald-950 via-green-900 to-stone-900 p-6 sm:p-10 text-white text-center">
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-300 bg-white/10 px-3 py-1 rounded-full border border-white/20 mb-3 inline-block">
              Direct Mill Supply
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-bold mb-3">
              Need Bulk Cocopeat or Coconut Products?
            </h3>
            <p className="text-white/85 text-xs sm:text-sm max-w-xl mx-auto mb-6">
              We supply container and truckload quantities of cocopeat blocks, loose powder, cold-pressed oil, and scrubbers for commercial farms, nurseries, export, and retail across India.
            </p>
            <a
              href="https://wa.me/916374966736?text=Hi%20DRS%20TRADERS%2C%20I%20am%20interested%20in%20a%20bulk%20quote%20for%20Coconut%20Products."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 sm:px-8 py-3 sm:py-3.5 bg-emerald-500 hover:bg-emerald-400 text-stone-950 font-bold text-xs uppercase tracking-wider rounded-full shadow-lg hover:shadow-xl transition-all"
            >
              <span>💬 WhatsApp for Wholesale Quote (+91 6374966736)</span>
            </a>
          </div>
        </div>
      </div>
    </main>
  )
}
