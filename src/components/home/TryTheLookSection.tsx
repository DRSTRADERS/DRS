'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import { ShoppingBag, ArrowRight, Check, Sparkles } from 'lucide-react'
import { getImageUrl, formatPrice, getDiscountPercent, parseJSON } from '@/lib/utils'
import { getSareeDisplayLabel } from '@/lib/constants'
import { useCartStore } from '@/store/cart'
import { Product } from '@/types'

interface Props {
  products: Product[]
}

export default function TryTheLookSection({ products }: Props) {
  const looks = useMemo(() => products.slice(0, 4), [products])
  const [selectedIdx, setSelectedIdx] = useState(0)
  const [addedSlug, setAddedSlug] = useState<string | null>(null)
  const { addItem } = useCartStore()

  if (!looks.length) return null

  const active = looks[selectedIdx] || looks[0]
  const activeImages = parseJSON<string[]>(active.images, [])
  const heroPhoto = activeImages[0] || '/saree-banner.jpg'
  const specs = parseJSON<Record<string, string>>(active.specs, {})
  const color = (active as any).selectedVariant?.color || specs['Colour'] || specs['Color'] || ''
  const fabric = (active as any).selectedVariant?.fabric || specs['Fabric'] || specs['Material'] || ''
  const discount = active.mrp ? getDiscountPercent(active.price, active.mrp) : 0

  const handleQuickAdd = () => {
    addItem({
      productId: active.id,
      title: active.title,
      price: active.price,
      image: heroPhoto,
      variant: (active as any).selectedVariant || undefined,
      quantity: 1,
      slug: active.slug,
      category: active.category,
    })
    setAddedSlug(active.slug)
    setTimeout(() => setAddedSlug(null), 1800)
  }

  return (
    <section
      aria-labelledby="try-the-look-heading"
      className="py-12 sm:py-16 bg-[#FAF8F5] border-b border-stone-200/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4 mb-6 sm:mb-8">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#4A0E1C] mb-1.5">
              Interactive Lookbook
            </p>
            <h2
              id="try-the-look-heading"
              className="font-serif text-2xl sm:text-4xl font-bold tracking-tight text-stone-950"
            >
              Try the <span className="text-[#B8860B]">Look.</span>
            </h2>
          </div>
          <Link
            href="/sarees"
            className="text-xs font-bold uppercase tracking-[0.16em] text-[#4A0E1C] hover:text-[#B8860B] transition-colors"
          >
            Shop All Looks →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-stretch">
          {/* Left: Featured Portrait Look */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/85 overflow-hidden shadow-sm grid grid-cols-1 sm:grid-cols-2">
            <Link
              href={`/products/${active.slug}`}
              className="relative aspect-[3/4] sm:aspect-auto sm:min-h-[380px] bg-[#F5F1EB] overflow-hidden block group"
            >
              <img
                src={getImageUrl(heroPhoto)}
                alt={active.title}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                onError={(e) => {
                  const img = e.currentTarget as HTMLImageElement
                  img.onerror = null
                  img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                }}
              />
              {discount > 0 && (
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-[#4A0E1C]/90 text-amber-200 text-[10px] font-bold">
                  {discount}% OFF
                </span>
              )}
            </Link>

            <div className="p-5 sm:p-7 flex flex-col justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#B8860B] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{getSareeDisplayLabel(active)}</span>
                </span>
                <Link href={`/products/${active.slug}`}>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-stone-950 hover:text-[#4A0E1C] transition-colors leading-snug">
                    {active.title}
                  </h3>
                </Link>
                {(color || fabric) && (
                  <p className="text-xs font-medium text-stone-600 mt-2">
                    {[color && `Colour: ${color}`, fabric && `Fabric: ${fabric}`].filter(Boolean).join(' · ')}
                  </p>
                )}
                {active.description && (
                  <p className="text-xs sm:text-sm text-stone-500 mt-3 line-clamp-3 leading-relaxed">
                    {active.description}
                  </p>
                )}
              </div>

              <div className="space-y-4 pt-3 border-t border-stone-100">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-sans text-2xl font-extrabold text-stone-950">
                    {formatPrice(active.price)}
                  </span>
                  {active.mrp && active.mrp > active.price && (
                    <span className="text-sm text-stone-400 line-through">
                      {formatPrice(active.mrp)}
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={handleQuickAdd}
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#4A0E1C] hover:bg-[#641427] text-white text-xs sm:text-sm font-semibold transition-all active:scale-95 shadow-sm"
                  >
                    {addedSlug === active.slug ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-300" />
                        <span>Added to Bag</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4 text-amber-300" />
                        <span>Add Look to Bag</span>
                      </>
                    )}
                  </button>
                  <Link
                    href={`/products/${active.slug}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl border border-stone-300 hover:border-[#4A0E1C] text-stone-900 hover:text-[#4A0E1C] text-xs sm:text-sm font-semibold transition-colors"
                  >
                    <span>Explore Drape &amp; Colours</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Interactive Look Selector List */}
          <div className="lg:col-span-5 grid grid-cols-2 lg:grid-cols-1 gap-3">
            {looks.map((look, idx) => {
              const imgs = parseJSON<string[]>(look.images, [])
              const isSelected = idx === selectedIdx
              return (
                <button
                  key={`${look.id}-look-${idx}`}
                  type="button"
                  onClick={() => setSelectedIdx(idx)}
                  className={`flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl border text-left transition-all duration-200 ${
                    isSelected
                      ? 'bg-[#4A0E1C] text-white border-[#4A0E1C] shadow-md'
                      : 'bg-white hover:bg-amber-50/50 text-stone-900 border-stone-200/80 hover:border-amber-300'
                  }`}
                >
                  <div className="w-14 h-16 sm:w-16 sm:h-20 rounded-xl overflow-hidden bg-[#F5F1EB] flex-shrink-0 border border-black/5">
                    <img
                      src={getImageUrl(imgs[0] || '/saree-banner.jpg')}
                      alt={look.title}
                      className="w-full h-full object-cover object-top"
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget as HTMLImageElement
                        img.onerror = null
                        img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80'
                      }}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className={`text-[10px] font-bold uppercase tracking-wider ${isSelected ? 'text-amber-300' : 'text-[#B8860B]'}`}>
                      Look 0{idx + 1} · {getSareeDisplayLabel(look)}
                    </p>
                    <p className={`font-serif font-semibold text-xs sm:text-sm line-clamp-2 leading-snug mt-0.5 ${isSelected ? 'text-white' : 'text-stone-900'}`}>
                      {look.title}
                    </p>
                    <p className={`text-xs font-bold mt-1 ${isSelected ? 'text-amber-200' : 'text-stone-700'}`}>
                      {formatPrice(look.price)}
                    </p>
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
