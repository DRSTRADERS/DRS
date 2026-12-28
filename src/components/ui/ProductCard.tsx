'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import { Star, ShoppingBag, Heart, Check, ArrowRight } from 'lucide-react'
import { Product } from '@/types'
import { trackAddToCart } from '@/lib/fpixel'
import { formatPrice, getDiscountPercent, parseJSON, getImageUrl } from '@/lib/utils'
import { getSareeDisplayLabel } from '@/lib/constants'
import { useCartStore } from '@/store/cart'
import { useWishlistStore } from '@/store/wishlist'
import ShareSareeButton from '@/components/ui/ShareSareeButton'

interface ProductCardProps {
  product: Product & { selectedVariant?: any }
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore()
  const { items: wishlistItems, toggleItem: toggleWishlist } = useWishlistStore()
  const [mounted, setMounted] = useState(false)
  const [addedToCart, setAddedToCart] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    setMounted(true)
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const wishlistKey = (product.slug || '').trim() || product.id
  const isWishlisted =
    mounted && wishlistItems.some((item) => ((item.slug || '').trim() || item.productId) === wishlistKey)

  const images = parseJSON<string[]>(product.images, [])
  const variants = parseJSON<any[]>(product.variants, [])
  const cardSpecs = parseJSON<Record<string, string>>(product.specs, {})
  const cardColor = product.selectedVariant?.color || (!product.selectedVariant ? (cardSpecs['Colour'] || cardSpecs['Color'] || '') : '')
  const cardFabric = product.selectedVariant?.fabric || cardSpecs['Fabric'] || cardSpecs['Material'] || ''
  const discount = product.mrp ? getDiscountPercent(product.price, product.mrp) : 0
  const isClothes = true
  const isSaree = true

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem({
      productId: product.id,
      title: product.title,
      price: product.price,
      image: images[0] || '',
      variant: product.selectedVariant || undefined,
      quantity: 1,
      slug: product.slug,
      category: product.category,
    })
    trackAddToCart({
      content_name: product.title,
      content_ids: [product.id],
      value: product.price,
      currency: 'INR',
    })
    setAddedToCart(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setAddedToCart(false), 2000)
  }

  const topBadge = product.isBestseller
    ? { label: 'Bestseller', cls: 'bg-stone-950/85 text-amber-200 border border-amber-300/30' }
    : discount > 0
    ? { label: `${discount}% OFF`, cls: 'bg-emerald-700/90 text-white' }
    : product.stock < 10 && product.stock > 0
    ? { label: 'Low Stock', cls: 'bg-rose-600/90 text-white' }
    : null

  return (
    <div className="group silk-sheen-card scroll-reveal-item relative bg-white rounded-2xl border border-stone-200/85 hover:border-stone-300 overflow-hidden shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_18px_38px_-14px_rgba(24,8,34,0.14)] flex flex-col h-full">
      {/* Top Floating Badge (Single uncluttered pill) */}
      {topBadge && (
        <div className="absolute top-2.5 left-2.5 z-10 pointer-events-none">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wide backdrop-blur-md shadow-xs ${topBadge.cls}`}>
            {topBadge.label}
          </span>
        </div>
      )}

      {/* Floating Wishlist & Share Actions */}
      <div className="absolute top-2.5 right-2.5 z-10 flex flex-col gap-1.5">
        <button
          type="button"
          aria-pressed={isWishlisted}
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
            toggleWishlist({
              productId: product.id,
              title: product.title,
              slug: product.slug,
              price: product.price,
              mrp: product.mrp,
              image: images[0] || '',
              variant: product.selectedVariant || undefined,
              subcategory: product.subcategory,
              category: product.category,
            })
          }}
          className={`icon-hit-target min-w-[40px] min-h-[40px] p-2 rounded-full backdrop-blur-md shadow-xs transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center ${
            isWishlisted
              ? 'bg-rose-50/95 text-rose-600 border border-rose-200'
              : 'bg-white/90 hover:bg-white text-stone-700 hover:text-rose-600 border border-stone-200/60'
          }`}
          aria-label={`Save ${product.title} to wishlist`}
        >
          <Heart className={`w-4 h-4 transition-colors ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
        </button>

        <ShareSareeButton
          title={product.title}
          slug={product.slug}
          price={product.price}
          variant="icon"
        />
      </div>

      {/* Product Image Frame (Balanced 3:4 Editorial Proportion) */}
      <Link href={`/products/${product.slug}`} className="block relative overflow-hidden bg-[#F6F4F0] flex-shrink-0 border-b border-stone-100">
        <div className={`relative w-full ${isClothes ? 'aspect-[3/4]' : 'aspect-square'} flex items-center justify-center p-2 sm:p-3`}>
          <img
            src={getImageUrl(images[0] || '')}
            alt={product.title}
            decoding="async"
            style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
            className="w-full h-full object-contain object-center group-hover:scale-[1.04] transition-transform duration-700"
            loading="eager"
            onError={(e) => {
              const img = e.currentTarget as HTMLImageElement
              img.onerror = null
              img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
            }}
          />
          
          {/* Weave Collection Pill */}
          <div className="absolute bottom-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-semibold text-stone-800 bg-white/90 backdrop-blur-md border border-stone-200/80 shadow-2xs uppercase tracking-wider">
            {getSareeDisplayLabel(product)}
          </div>

          {/* Quick-View Pill on Desktop Hover */}
          <div
            style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
            className="hidden sm:flex items-center justify-center gap-1 absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full text-[10px] font-semibold bg-stone-950/85 text-amber-200 backdrop-blur-md opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300"
          >
            <span>Quick View</span>
            <ArrowRight className="w-3 h-3" />
          </div>
        </div>
      </Link>

      {/* Product Details Section */}
      <div className="p-3 sm:p-4 flex flex-col flex-1 justify-between bg-white">
        <div>
          {(cardColor || cardFabric) && (
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-purple-900/75 truncate mb-1">
              {[cardColor, cardFabric].filter(Boolean).join(' · ')}
            </p>
          )}
          {/* Product Title */}
          <Link href={`/products/${product.slug}`}>
            <h3 className="font-serif font-semibold text-stone-900 text-xs sm:text-sm md:text-[15px] hover:text-purple-900 transition-colors mb-1.5 leading-snug line-clamp-2">
              {product.title}
            </h3>
          </Link>

          {/* Ratings (Shown only when reviews exist for cleaner cards) */}
          {product.reviewCount > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-3 h-3 ${
                      star <= Math.round(product.rating)
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-stone-200'
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] font-medium text-stone-500">
                ({product.reviewCount})
              </span>
            </div>
          )}

          {/* Pricing Row */}
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 mb-2.5 sm:mb-3">
            <span className="font-sans font-bold text-sm sm:text-base md:text-lg text-stone-950 tracking-tight whitespace-nowrap">
              {formatPrice(product.price)}
            </span>
            {product.mrp && product.mrp > product.price && (
              <span className="text-[11px] sm:text-xs text-stone-400 line-through whitespace-nowrap">
                {formatPrice(product.mrp)}
              </span>
            )}
            {discount > 0 && product.mrp && (
              <span className="text-[10px] sm:text-[11px] font-semibold text-emerald-700 leading-tight">
                {discount}% off · Save {formatPrice(product.mrp - product.price)}
              </span>
            )}
          </div>

          {/* Variation Swatches */}
          {Array.isArray(variants) && variants.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 mb-3">
              {variants.slice(0, 4).map((v, i) => {
                const labelStr = typeof v === 'string' ? v : (v?.label || v?.color || v?.packSize || '');
                const thumb = typeof v === 'object' ? ((v?.images && v?.images[0]) || v?.image) : null;
                if (thumb) {
                  return (
                    <img
                      key={i}
                      src={getImageUrl(thumb)}
                      alt={labelStr}
                      className="w-4 h-4 sm:w-5 sm:h-5 rounded-full object-cover ring-1 ring-stone-200"
                      title={labelStr}
                      onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                    />
                  )
                }
                return (
                  <span
                    key={i}
                    className="px-2 py-0.5 bg-stone-50 text-[9px] sm:text-[10px] font-medium rounded-full border border-stone-200/80 text-stone-600 truncate max-w-[64px]"
                    title={labelStr}
                  >
                    {labelStr}
                  </span>
                )
              })}
              {variants.length > 4 && (
                <span className="text-[9px] sm:text-[10px] font-medium text-stone-400">
                  +{variants.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="pt-1">
          {Array.isArray(variants) && variants.length > 0 ? (
            <Link
              href={`/products/${product.slug}`}
              className="w-full flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-300 border border-purple-900/35 text-purple-950 hover:bg-[#581c87] hover:border-[#581c87] hover:text-white group/btn"
            >
              <span>Select Option</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
            </Link>
          ) : (
            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className={`w-full flex items-center justify-center gap-1.5 py-2 sm:py-2.5 px-3 rounded-xl text-xs sm:text-[13px] font-semibold transition-all duration-300 active:scale-[0.98] ${
                product.stock === 0
                  ? 'bg-stone-100 text-stone-400 cursor-not-allowed border border-stone-200'
                  : addedToCart
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-gradient-to-r from-[#4c1d95] via-[#86198f] to-[#9d174d] hover:from-[#581c87] hover:to-[#b45309] text-white shadow-sm hover:shadow-md'
              }`}
            >
              {product.stock === 0 ? (
                'Out of Stock'
              ) : addedToCart ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added to Bag</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Bag</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
