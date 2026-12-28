'use client'

import { useState, useEffect, useMemo } from 'react'
import { flushSync } from 'react-dom'
import { usePathname, useSearchParams } from 'next/navigation'
import ProductGrid from '@/components/product/ProductGrid'
import {
  SAREE_COLLECTIONS,
  normalizeSareeCollection,
  matchesSareeCollection,
} from '@/lib/constants'
import { Sparkles } from 'lucide-react'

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
  const [maxPrice, setMaxPrice] = useState<number | null>(() => {
    const raw = Number(searchParams?.get('maxPrice'))
    return Number.isFinite(raw) && raw > 0 ? raw : null
  })

  useEffect(() => {
    const col = normalizeSareeCollection(
      searchParams?.get('collection') || searchParams?.get('subcategory') || ''
    )
    setActiveCollection(col)
    setBestsellersOnly(searchParams?.get('filter') === 'bestsellers')
    const rawMax = Number(searchParams?.get('maxPrice'))
    setMaxPrice(Number.isFinite(rawMax) && rawMax > 0 ? rawMax : null)
  }, [searchParams])

  const filters = [
    { label: 'All Sarees', value: '' },
    ...SAREE_COLLECTIONS.map((c) => ({ label: c.name, value: c.slug })),
  ]

  const handleSelectCollection = (val: string, priceCap: number | null = null, onlyBest = false) => {
    const normalized = normalizeSareeCollection(val)
    const updateFilterState = () => {
      setActiveCollection(normalized)
      setBestsellersOnly(onlyBest)
      setMaxPrice(priceCap)
    }

    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      ;(document as any).startViewTransition(() => {
        flushSync(updateFilterState)
      })
    } else {
      updateFilterState()
    }

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      params.delete('subcategory')
      if (onlyBest) params.set('filter', 'bestsellers')
      else params.delete('filter')
      if (priceCap) params.set('maxPrice', String(priceCap))
      else params.delete('maxPrice')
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

  const searchQuery = (searchParams?.get('search') || searchParams?.get('q') || '').trim().toLowerCase()

  const filteredProducts = useMemo(() => {
    let list = initialProducts

    if (bestsellersOnly) {
      const bs = list.filter((p) => p.isBestseller)
      if (bs.length > 0) list = bs
    }

    if (maxPrice) {
      list = list.filter((p) => Number(p.price) <= maxPrice)
    }

    if (activeCollection) {
      list = list.filter((p) => matchesSareeCollection(p, activeCollection))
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
  }, [initialProducts, activeCollection, searchQuery, bestsellersOnly])

  const activeLabel = filters.find((f) => f.value === activeCollection && f.value !== '')?.label

  return (
    <main className="min-h-[100dvh]">
      {/* Luxury Saree Boutique Hero Banner */}
      {bannerImg !== '/saree-banner.jpg' && !bannerTitle?.trim() ? (
        <div>
          <div className="relative w-full overflow-hidden bg-[#1a0526]">
            <img
              src={bannerImg}
              alt="DRS Traders Saree Collection"
              className="w-full h-auto block object-center"
            />
          </div>
          <div className="bg-gradient-to-r from-[#1a0526] via-[#2b083d] to-[#1a0526] border-b border-amber-400/20 px-4 py-3.5 sm:py-4 text-center">
            <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-center sm:justify-between gap-2">
              <div className="flex items-center gap-2.5 flex-wrap justify-center">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-400/15 border border-amber-300/30 text-amber-200 text-[10px] sm:text-xs font-bold uppercase tracking-widest">
                  <Sparkles className="w-3 h-3 text-amber-300" />
                  <span>Salem Silk &amp; Zari Heritage</span>
                </span>
                <h1 className="font-serif text-lg sm:text-2xl font-bold text-white">
                  {activeLabel || 'Signature Saree Boutique'}
                </h1>
              </div>
              <p className="text-amber-100/90 text-[11px] sm:text-xs font-medium">
                {filteredProducts.length} {filteredProducts.length === 1 ? 'Exquisite Drape' : 'Exquisite Drapes'} · Insured Pan-India Dispatch
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative w-full overflow-hidden bg-[#1a0526]">
          <img
            src={bannerImg}
            alt={bannerTitle || 'DRS Traders Saree Collection'}
            className="w-full h-auto max-h-[460px] object-cover object-center block"
          />
          <div className="absolute inset-0 z-10 bg-gradient-to-t from-[#14021c]/85 via-[#2a0638]/25 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-4 sm:bottom-7 flex flex-col items-center text-center px-4 z-20">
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
      )}

      {/* Filter Navigation Bar */}
      <div className="sticky top-[110px] sm:top-[126px] lg:top-[82px] z-30 bg-white/85 backdrop-blur-xl border-b border-amber-200/50 shadow-xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex gap-2 overflow-x-auto py-2.5 sm:py-3 no-scrollbar" style={{ scrollbarWidth: 'none' }}>
            {filters.map((f) => {
              const isSelected = activeCollection === f.value && !bestsellersOnly && !maxPrice
              return (
                <button
                  key={f.value || 'all'}
                  type="button"
                  onClick={() => handleSelectCollection(f.value)}
                  className={`flex-shrink-0 min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                    isSelected
                      ? 'saree-gradient text-white shadow-md shadow-fuchsia-900/25 scale-[1.02]'
                      : 'bg-white/80 border border-amber-200/70 text-stone-700 hover:border-fuchsia-300 hover:text-purple-900'
                  }`}
                >
                  <span>{f.label}</span>
                </button>
              )
            })}
            <button
              type="button"
              onClick={() => handleSelectCollection(activeCollection, null, !bestsellersOnly)}
              className={`flex-shrink-0 min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                bestsellersOnly
                  ? 'saree-gradient text-white shadow-md shadow-fuchsia-900/25 scale-[1.02]'
                  : 'bg-amber-50/90 border border-amber-300/70 text-amber-950 hover:bg-amber-100'
              }`}
            >
              <span>★ Bestsellers</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectCollection(activeCollection, maxPrice === 1500 ? null : 1500, bestsellersOnly)}
              className={`flex-shrink-0 min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                maxPrice === 1500
                  ? 'saree-gradient text-white shadow-md shadow-fuchsia-900/25 scale-[1.02]'
                  : 'bg-emerald-50/90 border border-emerald-200/80 text-emerald-900 hover:bg-emerald-100'
              }`}
            >
              <span>Under ₹1,500</span>
            </button>
          </div>
        </div>
      </div>

      {/* Product Grid Area */}
      <div
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-5 pb-24 sm:py-8"
        style={{ viewTransitionName: 'saree-catalog-grid' }}
      >
        <ProductGrid
          products={filteredProducts as any}
          theme="saree"
          activeSubcategoryName={activeLabel}
        />
      </div>
    </main>
  )
}
