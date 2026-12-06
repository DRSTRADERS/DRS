'use client'

import { useState, useEffect, useMemo } from 'react'
import { usePathname, useSearchParams } from 'next/navigation'
import ProductGrid from '@/components/product/ProductGrid'
import { SAREE_COLLECTIONS, normalizeSareeCollection, matchesSareeCollection } from '@/lib/constants'
import { Sparkles, Search, X } from 'lucide-react'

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
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const initialCol = normalizeSareeCollection(
    searchParams?.get('collection') || searchParams?.get('subcategory') || initialSubcategory || ''
  )
  const [activeCollection, setActiveCollection] = useState<string>(initialCol)
  const [bestsellersOnly, setBestsellersOnly] = useState<boolean>(
    searchParams?.get('filter') === 'bestsellers'
  )
  const [localSearch, setLocalSearch] = useState<string>(
    (searchParams?.get('search') || searchParams?.get('q') || '').trim()
  )
  const [minPrice, setMinPrice] = useState<number | null>(() => {
    const raw = searchParams?.get('minPrice')
    return raw && !Number.isNaN(Number(raw)) ? Number(raw) : null
  })
  const [maxPrice, setMaxPrice] = useState<number | null>(() => {
    const raw = searchParams?.get('maxPrice')
    return raw && !Number.isNaN(Number(raw)) ? Number(raw) : null
  })

  useEffect(() => {
    const col = normalizeSareeCollection(
      searchParams?.get('collection') || searchParams?.get('subcategory') || ''
    )
    setActiveCollection(col)
    setBestsellersOnly(searchParams?.get('filter') === 'bestsellers')
    setLocalSearch((searchParams?.get('search') || searchParams?.get('q') || '').trim())
    const minRaw = searchParams?.get('minPrice')
    const maxRaw = searchParams?.get('maxPrice')
    setMinPrice(minRaw && !Number.isNaN(Number(minRaw)) ? Number(minRaw) : null)
    setMaxPrice(maxRaw && !Number.isNaN(Number(maxRaw)) ? Number(maxRaw) : null)
  }, [searchParams])

  const filters = [
    { label: 'All Sarees', value: '' },
    ...SAREE_COLLECTIONS.map((c) => ({ label: c.name, value: c.slug })),
  ]

  const handleSelectCollection = (val: string) => {
    const normalized = normalizeSareeCollection(val)
    setActiveCollection(normalized)
    setBestsellersOnly(false)
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      params.delete('subcategory')
      params.delete('filter')
      if (normalized) {
        params.set('collection', normalized)
      } else {
        params.delete('collection')
      }
      const qs = params.toString()
      const targetUrl = qs ? `${pathname}?${qs}` : pathname
      window.history.replaceState(null, '', targetUrl)
    }
  }

  const searchQuery = localSearch.trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    let list = initialProducts

    if (bestsellersOnly) {
      const bs = list.filter((p) => p.isBestseller)
      if (bs.length > 0) list = bs
    }

    if (activeCollection) {
      list = list.filter((p) => matchesSareeCollection(p, activeCollection))
    }

    if (minPrice !== null) {
      list = list.filter((p) => Number(p.price) >= minPrice)
    }
    if (maxPrice !== null) {
      list = list.filter((p) => Number(p.price) <= maxPrice)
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
        return titleMatch || descMatch || subMatch || tags.includes(searchQuery)
      })
    }

    return list
  }, [initialProducts, activeCollection, searchQuery, bestsellersOnly, minPrice, maxPrice])

  const activeLabel = filters.find((f) => f.value === activeCollection && f.value !== '')?.label

  return (
    <main className="min-h-screen">
      {/* Luxury Saree Boutique Hero Banner */}
      <div className="relative w-full h-[200px] xs:h-[230px] sm:h-[290px] md:h-[350px] lg:h-[390px] overflow-hidden bg-[#1a0526]">
        <img
          src={bannerImg}
          alt={bannerTitle || 'DRS Traders Saree Collection'}
          className="w-full h-full object-cover object-center block"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#14021c]/85 via-[#2a0638]/40 to-transparent pointer-events-none" />
        <div className="absolute inset-x-0 bottom-5 sm:bottom-7 flex flex-col items-center text-center px-4 z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[10px] sm:text-xs font-bold uppercase tracking-widest mb-2 backdrop-blur-md">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Salem Silk &amp; Zari Heritage</span>
          </span>
          <h1 className="font-serif text-xl sm:text-3xl md:text-4xl font-bold text-white drop-shadow">
            {activeLabel || (bannerTitle?.trim() || 'Signature Saree Boutique')}
          </h1>
          <p className="text-amber-100/90 text-[11px] sm:text-xs mt-1 font-medium">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'Exquisite Drape' : 'Exquisite Drapes'} · Insured Pan-India Dispatch
          </p>
        </div>
      </div>

      {/* Filter Navigation Bar */}
      <div className="sticky top-[94px] lg:top-[80px] z-30 bg-white/85 backdrop-blur-xl border-b border-amber-200/50 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 space-y-2">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
            <div className="flex gap-2 overflow-x-auto no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map((f) => {
                const isSelected = activeCollection === f.value
                return (
                  <button
                    key={f.value || 'all'}
                    type="button"
                    onClick={() => handleSelectCollection(f.value)}
                    className={`flex-shrink-0 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'saree-gradient text-white shadow-md shadow-fuchsia-900/25 scale-[1.02]'
                        : 'bg-white/80 border border-amber-200/70 text-stone-700 hover:border-fuchsia-300 hover:text-purple-900'
                    }`}
                  >
                    <span>{f.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Inline Quick Saree Filter Search */}
            <div className="relative w-full md:w-64 flex-shrink-0">
              <Search className="w-3.5 h-3.5 text-purple-700 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="Filter by silk, color, zari..."
                aria-label="Filter sarees by keyword"
                className="w-full pl-9 pr-8 py-1.5 rounded-full bg-white border border-amber-200/80 focus:border-purple-500 text-xs text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => setLocalSearch('')}
                  aria-label="Clear search filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {(minPrice !== null || maxPrice !== null || bestsellersOnly) && (
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="text-stone-500 font-medium">Active filter:</span>
              {bestsellersOnly && (
                <button
                  type="button"
                  onClick={() => setBestsellersOnly(false)}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-900 font-semibold"
                >
                  Bestsellers <X className="w-3 h-3" />
                </button>
              )}
              {(minPrice !== null || maxPrice !== null) && (
                <button
                  type="button"
                  onClick={() => { setMinPrice(null); setMaxPrice(null) }}
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold"
                >
                  Budget: {minPrice ? `₹${minPrice}` : '₹0'} – {maxPrice ? `₹${maxPrice}` : 'Any'} <X className="w-3 h-3" />
                </button>
              )}
            </div>
          )}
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
