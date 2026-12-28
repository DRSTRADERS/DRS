'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, ShoppingBag, ArrowRight, Check } from 'lucide-react'
import { getImageUrl, formatPrice, getDiscountPercent, parseJSON } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { Product } from '@/types'

interface Props {
  products: Product[]
}

export default function SilkRailShowcase({ products }: Props) {
  const railItems = useMemo(() => {
    const items = products.filter((p) => Array.isArray(parseJSON(p.images, p.images)) && (parseJSON<string[]>(p.images, []).length > 0))
    return (items.length > 0 ? items : products).slice(0, 7)
  }, [products])

  const [activeIdx, setActiveIdx] = useState(0)
  const [addedId, setAddedId] = useState<string | null>(null)
  const { addItem } = useCartStore()

  if (!railItems.length) return null

  const safeActive = ((activeIdx % railItems.length) + railItems.length) % railItems.length
  const activeProduct = railItems[safeActive]
  const activeImgs = parseJSON<string[]>(activeProduct.images, [])
  const activeImg = activeImgs[0] || '/saree-banner.jpg'
  const discount = activeProduct.mrp ? getDiscountPercent(activeProduct.price, activeProduct.mrp) : 0

  const getRelativeOffset = (index: number) => {
    const total = railItems.length
    let diff = index - safeActive
    if (diff > total / 2) diff -= total
    if (diff < -total / 2) diff += total
    return diff
  }

  const handleAddActive = () => {
    addItem({
      productId: activeProduct.id,
      title: activeProduct.title,
      price: activeProduct.price,
      image: activeImg,
      variant: (activeProduct as any).selectedVariant || undefined,
      quantity: 1,
      slug: activeProduct.slug,
      category: activeProduct.category,
    })
    setAddedId(activeProduct.id)
    setTimeout(() => setAddedId(null), 1800)
  }

  return (
    <section
      aria-label="Saree Boutique Rail"
      className="relative py-10 sm:py-16 bg-white border-b border-stone-200/80 overflow-hidden select-none"
    >
      {/* Subtle Horizontal Clothing Rail Bar */}
      <div className="relative max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="relative pt-6 sm:pt-8">
          {/* Brass Boutique Rail Rod */}
          <div
            aria-hidden="true"
            className="absolute top-6 sm:top-8 left-4 right-4 h-[3px] rounded-full bg-gradient-to-r from-stone-200 via-[#b8860b]/70 to-stone-200 shadow-xs"
          />

          {/* Hanging Saree Rail Stage */}
          <div className="relative h-[275px] sm:h-[340px] md:h-[380px] flex items-center justify-center">
            {railItems.map((item, idx) => {
              const offset = getRelativeOffset(idx)
              const absOffset = Math.abs(offset)
              const isCenter = offset === 0
              if (absOffset > 3 && railItems.length > 5) return null

              const imgs = parseJSON<string[]>(item.images, [])
              const thumb = imgs[0] || '/saree-banner.jpg'

              const translateXDesktop = offset * 145
              const scale = isCenter ? 1 : absOffset === 1 ? 0.78 : absOffset === 2 ? 0.64 : 0.52
              const opacity = isCenter ? 1 : absOffset === 1 ? 0.75 : absOffset === 2 ? 0.45 : 0.2
              const zIndex = 30 - absOffset * 5

              return (
                <button
                  key={`${item.id}-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Highlight ${item.title}`}
                  style={{
                    transform: `translateX(${translateXDesktop}px) scale(${scale})`,
                    opacity,
                    zIndex,
                    filter: isCenter ? 'blur(0px)' : `blur(${absOffset * 1.1}px)`,
                  }}
                  className="group absolute top-0 flex flex-col items-center transition-all duration-500 ease-out focus:outline-none"
                >
                  {/* Brass Hanger Hook & Shoulder */}
                  <div className="flex flex-col items-center pointer-events-none">
                    <div className="w-2.5 h-3.5 border-2 border-[#b8860b] border-b-0 rounded-t-full -mt-1" />
                    <div className="w-20 sm:w-24 h-3 border-t-2 border-x-2 border-[#9a7020] rounded-t-2xl -mb-1 bg-transparent" />
                  </div>

                  {/* Draped Garment / Saree Card on Hanger */}
                  <div
                    className={`relative w-[150px] sm:w-[195px] md:w-[220px] aspect-[3/4] rounded-2xl overflow-hidden bg-[#FAF8F5] transition-all duration-500 ${
                      isCenter
                        ? 'ring-2 ring-[#b8860b]/60 shadow-[0_24px_50px_-14px_rgba(74,14,28,0.28)]'
                        : 'ring-1 ring-stone-200/80 shadow-md'
                    }`}
                  >
                    <img
                      src={getImageUrl(thumb)}
                      alt={item.title}
                      className="w-full h-full object-cover object-top"
                      loading="eager"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement
                        img.onerror = null
                        img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                      }}
                    />
                    {isCenter && discount > 0 && (
                      <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-[#4A0E1C]/90 text-amber-200 text-[10px] font-bold">
                        {discount}% OFF
                      </span>
                    )}
                  </div>
                </button>
              )
            })}

            {/* Left / Right Rail Controls */}
            {railItems.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveIdx((p) => p - 1)}
                  aria-label="Previous saree on rail"
                  className="absolute left-1 sm:left-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#4A0E1C] text-stone-800 hover:text-white border border-stone-200 shadow-md flex items-center justify-center transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveIdx((p) => p + 1)}
                  aria-label="Next saree on rail"
                  className="absolute right-1 sm:right-4 top-1/2 -translate-y-1/2 z-40 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/95 hover:bg-[#4A0E1C] text-stone-800 hover:text-white border border-stone-200 shadow-md flex items-center justify-center transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active Rail Caption + Swatch Dots + Signature Headline */}
        <div className="mt-4 sm:mt-6 text-center max-w-2xl mx-auto">
          {/* Interactive Dot Selector */}
          {railItems.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mb-4">
              {railItems.map((it, idx) => (
                <button
                  key={`${it.id}-dot-${idx}`}
                  type="button"
                  onClick={() => setActiveIdx(idx)}
                  aria-label={`Select ${it.title}`}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    idx === safeActive
                      ? 'w-7 bg-[#4A0E1C]'
                      : 'w-2 bg-stone-300 hover:bg-[#b8860b]'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Editorial Split Headline matching the Reel */}
          <h2 className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-stone-950">
            Draped in devotion.{' '}
            <span className="text-[#B8860B] italic">Worn in light.</span>
          </h2>

          {/* Active Saree Quick Details & Conversion Actions */}
          <div className="mt-3 flex flex-col items-center gap-3">
            <Link
              href={`/products/${activeProduct.slug}`}
              className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm sm:text-base font-medium text-stone-700 hover:text-[#4A0E1C] max-w-xl px-2 transition-colors"
            >
              <span className="truncate max-w-[260px] sm:max-w-[380px]">{activeProduct.title}</span>
              <span className="text-stone-400">·</span>
              <strong className="text-[#4A0E1C] font-bold flex-shrink-0">{formatPrice(activeProduct.price)}</strong>
            </Link>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={handleAddActive}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#4A0E1C] hover:bg-[#641427] text-white text-xs sm:text-sm font-semibold shadow-sm transition-all active:scale-95"
              >
                {addedId === activeProduct.id ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-300" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4 text-amber-300" />
                    <span>Add This Drape</span>
                  </>
                )}
              </button>
              <Link
                href={`/products/${activeProduct.slug}`}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-[#FAF8F5] hover:bg-amber-50 border border-stone-300 text-stone-900 text-xs sm:text-sm font-semibold transition-colors"
              >
                <span>View Details</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
