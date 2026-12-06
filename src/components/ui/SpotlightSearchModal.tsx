'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Search, X, Sparkles, ArrowRight, Flame, Tag, Loader2 } from 'lucide-react'
import { SAREE_COLLECTIONS } from '@/lib/constants'
import { formatPrice, parseJSON } from '@/lib/utils'

interface SearchProduct {
  id: string
  title: string
  slug: string
  price: number
  mrp?: number | null
  subcategory?: string | null
  images: string | string[]
}

const TRENDING_SEARCHES = [
  { label: 'Kanchipuram Bridal', href: '/sarees?collection=kanchipuram' },
  { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
  { label: 'Banarasi Botty', href: '/sarees?collection=banarasi' },
  { label: 'Linen & Cotton', href: '/sarees?collection=linen-cotton' },
  { label: 'Zari Border', href: '/sarees?search=zari' },
  { label: 'Bestsellers', href: '/sarees?filter=bestsellers' },
]

const BUDGET_PILLS = [
  { label: 'Under ₹999', href: '/sarees?maxPrice=999' },
  { label: '₹1,000 – ₹1,999', href: '/sarees?minPrice=1000&maxPrice=1999' },
  { label: 'Royal Silk ₹2,000+', href: '/sarees?minPrice=2000' },
]

export function openSpotlightSearch(initialQuery?: string) {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('drs:open-search', { detail: { query: initialQuery || '' } }))
  }
}

export default function SpotlightSearchModal() {
  const router = useRouter()
  const dialogRef = useRef<HTMLDialogElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchProduct[]>([])
  const [loading, setLoading] = useState(false)

  // Listen for global open-search events and keyboard shortcut `/` or Cmd/Ctrl+K
  useEffect(() => {
    const handleOpenEvent = (e: Event) => {
      const detail = (e as CustomEvent<{ query?: string }>).detail
      if (detail?.query !== undefined) {
        setQuery(detail.query)
      }
      setIsOpen(true)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)

      if ((e.key === '/' && !isTyping) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault()
        setIsOpen(true)
      }
    }

    window.addEventListener('drs:open-search', handleOpenEvent)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('drs:open-search', handleOpenEvent)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  // Synchronize React open state with native <dialog>.showModal()
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (isOpen && !dialog.open) {
      dialog.showModal()
      requestAnimationFrame(() => inputRef.current?.focus())
    } else if (!isOpen && dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  // Native close event + progressive light-dismiss fallback for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    const handleNativeClose = () => setIsOpen(false)
    dialog.addEventListener('close', handleNativeClose)

    let cleanupPointer = () => {}
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e: PointerEvent) => {
        const rect = dialog.getBoundingClientRect()
        return e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom
      }
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e)
      }
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) dialog.close()
        pressedOutside = false
      }
      dialog.addEventListener('pointerdown', onPointerDown)
      dialog.addEventListener('pointerup', onPointerUp)
      cleanupPointer = () => {
        dialog.removeEventListener('pointerdown', onPointerDown)
        dialog.removeEventListener('pointerup', onPointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleNativeClose)
      cleanupPointer()
    }
  }, [])

  // Debounced live product search against /api/products
  useEffect(() => {
    if (!isOpen) return
    const trimmed = query.trim()
    const controller = new AbortController()
    const delay = trimmed ? 180 : 0

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        const url = trimmed
          ? `/api/products?search=${encodeURIComponent(trimmed)}&limit=6`
          : `/api/products?bestseller=true&limit=4`
        const res = await fetch(url, { signal: controller.signal })
        if (res.ok) {
          const data = await res.json()
          setResults(Array.isArray(data.products) ? data.products : [])
        }
      } catch (err: any) {
        if (err?.name !== 'AbortError') setResults([])
      } finally {
        setLoading(false)
      }
    }, delay)

    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [query, isOpen])

  const closeModal = () => {
    dialogRef.current?.close()
    setIsOpen(false)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const q = query.trim()
    closeModal()
    if (q) {
      router.push(`/sarees?search=${encodeURIComponent(q)}`)
    } else {
      router.push('/sarees')
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as any)}
      aria-labelledby="spotlight-search-title"
      className="spotlight-dialog w-[calc(100vw-1.5rem)] max-w-2xl rounded-3xl bg-[#14021e]/98 text-white border border-amber-400/35 shadow-[0_32px_90px_rgba(0,0,0,0.75)] p-0 overflow-hidden"
    >
      {/* Top Gold Shimmer Edge */}
      <div className="h-[2px] w-full bg-gradient-to-r from-fuchsia-500 via-amber-400 to-rose-500" />

      {/* Search Bar Header */}
      <div className="p-4 sm:p-5 border-b border-white/10">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h1 id="spotlight-search-title" className="font-serif text-sm sm:text-base font-bold text-amber-200">
              Find Your Signature Saree
            </h1>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="Close search"
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-stone-300 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="relative flex items-center">
          <Search className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 absolute left-4 pointer-events-none" />
          <input
            ref={inputRef}
            type="search"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Kanchipuram silk, Banarasi, Kubera Pattu, zari color..."
            className="w-full pl-11 pr-24 py-3 sm:py-3.5 rounded-2xl bg-white/10 border border-amber-400/35 focus:border-amber-300 focus:bg-white/15 text-sm text-white placeholder:text-stone-300/75 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-stone-950 text-xs font-extrabold tracking-wide hover:brightness-105 transition-all"
          >
            Search
          </button>
        </form>
      </div>

      {/* Scrollable Results & Quick Discovery Area */}
      <div className="max-h-[70dvh] overflow-y-auto p-4 sm:p-5 space-y-5">
        {/* Live Instant Saree Matches */}
        <div>
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-bold uppercase tracking-widest text-amber-300 flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>{query.trim() ? 'Matching Sarees' : 'Featured Saree Bestsellers'}</span>
            </span>
            {loading && <Loader2 className="w-3.5 h-3.5 text-amber-300 animate-spin" />}
          </div>

          {results.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {results.map((item) => {
                const imgs = Array.isArray(item.images) ? item.images : parseJSON<string[]>(item.images, [])
                const thumb = imgs[0] || '/saree-banner.jpg'
                const discountPct =
                  item.mrp && item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0
                return (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    onClick={closeModal}
                    className="group flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.06] hover:bg-white/[0.13] border border-white/10 hover:border-amber-300/40 transition-colors"
                  >
                    <img
                      src={thumb}
                      alt={item.title}
                      className="w-12 h-14 rounded-xl object-cover bg-purple-950 flex-shrink-0 border border-white/15"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-white group-hover:text-amber-200 line-clamp-1">
                        {item.title}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-xs font-bold text-amber-300">{formatPrice(item.price)}</span>
                        {discountPct > 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/25">
                            {discountPct}% OFF
                          </span>
                        )}
                      </div>
                      {item.subcategory && (
                        <p className="text-[10px] text-stone-400 capitalize mt-0.5 truncate">{item.subcategory}</p>
                      )}
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-stone-400 group-hover:text-amber-300 flex-shrink-0" />
                  </Link>
                )
              })}
            </div>
          ) : (
            !loading && (
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 text-center">
                <p className="text-xs text-stone-300">No exact matches found for &ldquo;{query}&rdquo;.</p>
                <Link
                  href="/sarees"
                  onClick={closeModal}
                  className="inline-flex items-center gap-1.5 mt-2 text-xs font-bold text-amber-300 hover:text-amber-200"
                >
                  Browse Full Saree Collection <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )
          )}
        </div>

        {/* Trending Collections & Weaves */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-2">
            Trending Weaves &amp; Collections
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TRENDING_SEARCHES.map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                onClick={closeModal}
                className="px-3 py-1.5 rounded-full text-xs font-semibold bg-white/10 hover:bg-amber-400 hover:text-stone-950 text-stone-200 border border-white/15 transition-colors"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Budget Racks */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-stone-400 mb-2 flex items-center gap-1.5">
            <Tag className="w-3 h-3 text-amber-400" />
            <span>Shop by Budget</span>
          </p>
          <div className="flex flex-wrap gap-2">
            {BUDGET_PILLS.map((pill) => (
              <Link
                key={pill.label}
                href={pill.href}
                onClick={closeModal}
                className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-gradient-to-r from-fuchsia-600/35 to-amber-500/25 hover:from-amber-400 hover:to-amber-500 hover:text-stone-950 text-amber-200 border border-amber-400/30 transition-colors"
              >
                {pill.label}
              </Link>
            ))}
          </div>
        </div>

        {/* Sub-Collection Quick Shortcuts */}
        <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-stone-400">
          <div className="flex items-center gap-2 flex-wrap">
            {SAREE_COLLECTIONS.slice(0, 3).map((col) => (
              <Link
                key={col.id}
                href={`/sarees?collection=${col.slug}`}
                onClick={closeModal}
                className="hover:text-amber-300 transition-colors"
              >
                #{col.name}
              </Link>
            ))}
          </div>
          <Link
            href={query.trim() ? `/sarees?search=${encodeURIComponent(query.trim())}` : '/sarees'}
            onClick={closeModal}
            className="inline-flex items-center gap-1 font-bold text-amber-300 hover:text-amber-200"
          >
            <span>Explore Full Catalog</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </dialog>
  )
}
