'use client'

import { useState, useEffect, useMemo } from 'react'
import { flushSync } from 'react-dom'
import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import ProductGrid from '@/components/product/ProductGrid'
import {
  SAREE_COLLECTIONS,
  normalizeSareeCollection,
  matchesSareeCollection,
} from '@/lib/constants'
import { Sparkles, ArrowUpDown, RotateCcw, ChevronRight } from 'lucide-react'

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
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount' | 'newest'>('featured')
  const [inStockOnly, setInStockOnly] = useState(false)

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

    if (inStockOnly) {
      list = list.filter((p) => Number(p.stock ?? 0) > 0)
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

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => Number(a.price) - Number(b.price))
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => Number(b.price) - Number(a.price))
    }
    if (sortBy === 'discount') {
      const pct = (p: any) => (p.mrp && p.mrp > p.price ? ((p.mrp - p.price) / p.mrp) * 100 : 0)
      return [...list].sort((a, b) => pct(b) - pct(a))
    }
    if (sortBy === 'newest') {
      return [...list].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime())
    }

    return list
  }, [initialProducts, activeCollection, searchQuery, bestsellersOnly, maxPrice, inStockOnly, sortBy])

  const hasActiveFilter = Boolean(activeCollection || bestsellersOnly || maxPrice || inStockOnly || searchQuery)

  const handleResetFilters = () => {
    setActiveCollection('')
    setBestsellersOnly(false)
    setMaxPrice(null)
    setInStockOnly(false)
    setSortBy('featured')
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', pathname)
    }
  }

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

      {/* Filter & E-Commerce Sort Toolbar */}
      <div className="sticky top-[108px] sm:top-[124px] lg:top-[80px] z-30 bg-white/95 backdrop-blur-xl border-b border-stone-200 shadow-2xs">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 py-2.5 sm:py-3">
            <div className="flex gap-2 overflow-x-auto no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {filters.map((f) => {
                const isSelected = activeCollection === f.value && !bestsellersOnly && !maxPrice
                return (
                  <button
                    key={f.value || 'all'}
                    type="button"
                    onClick={() => handleSelectCollection(f.value)}
                    className={`flex-shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#3D0814] text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200/80 text-stone-700'
                    }`}
                  >
                    <span>{f.label}</span>
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => handleSelectCollection(activeCollection, maxPrice, !bestsellersOnly)}
                className={`flex-shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  bestsellersOnly
                    ? 'bg-[#3D0814] text-white shadow-xs'
                    : 'bg-amber-50 border border-amber-200 text-amber-950 hover:bg-amber-100'
                }`}
              >
                <span>★ Bestsellers</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectCollection(activeCollection, maxPrice === 1500 ? null : 1500, bestsellersOnly)}
                className={`flex-shrink-0 min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all cursor-pointer ${
                  maxPrice === 1500
                    ? 'bg-[#3D0814] text-white shadow-xs'
                    : 'bg-emerald-50 border border-emerald-200 text-emerald-900 hover:bg-emerald-100'
                }`}
              >
                <span>Under ₹1,500</span>
              </button>
            </div>

            {/* Right Controls: In-Stock, Sort */}
            <div className="flex items-center justify-between md:justify-end gap-2 flex-shrink-0 pt-1 md:pt-0 border-t md:border-t-0 border-stone-100">
              <button
                type="button"
                onClick={() => setInStockOnly((v) => !v)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  inStockOnly
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-stone-300'
                }`}
              >
                In Stock
              </button>

              <div className="relative flex items-center">
                <ArrowUpDown className="w-3.5 h-3.5 text-stone-500 absolute left-2.5 pointer-events-none" />
                <select
                  aria-label="Sort sarees"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="pl-7 pr-6 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-stone-800 focus:outline-none focus:border-[#3D0814]"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="newest">Newest First</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="discount">Biggest Savings</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Grid Area */}
      <div
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-4 pb-24 sm:py-7"
        style={{ viewTransitionName: 'saree-catalog-grid' }}
      >
        {/* Breadcrumb & Active Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 text-xs text-stone-500">
          <div className="flex items-center gap-1.5">
            <Link href="/" className="hover:text-[#3D0814] font-medium">Home</Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-stone-900 font-semibold">{activeLabel || 'All Sarees'}</span>
            {searchQuery && (
              <span className="ml-1 px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 font-medium">
                &ldquo;{searchQuery}&rdquo;
              </span>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="font-medium text-stone-600">
              Showing {filteredProducts.length} {filteredProducts.length === 1 ? 'saree' : 'sarees'}
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-1 text-[#3D0814] font-semibold hover:underline"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        <ProductGrid
          products={filteredProducts as any}
          theme="saree"
          activeSubcategoryName={activeLabel}
        />
      </div>
    </main>
  )
}
