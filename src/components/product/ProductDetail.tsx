'use client'
import { useState, useEffect } from 'react'
import { flushSync } from 'react-dom'
import Image from 'next/image'
import Link from 'next/link'
import { ShoppingCart, Zap, MessageCircle, Star, Package, Shield, RefreshCw, ChevronRight, Heart } from 'lucide-react'
import { formatPrice, getDiscountPercent, getImageUrl } from '@/lib/utils'
import { useCartStore } from '@/store/cart'
import { useWishlistStore } from '@/store/wishlist'
import ProductCard from '@/components/ui/ProductCard'
import ShareSareeButton from '@/components/ui/ShareSareeButton'
import ProductReviewSection from '@/components/product/ProductReviewSection'
import { trackAddToCart, trackViewContent } from '@/lib/fpixel'
import { Product } from '@/types'
import { getSareeDisplayLabel, getSareeCollectionSlug } from '@/lib/constants'

interface Review {
  id: string; name: string; rating: number; comment?: string; verified: boolean; createdAt: string
}

interface Props {
  product: Product & { reviews?: Review[]; careUsage?: string }
  related: Product[]
}

import { useSearchParams } from 'next/navigation'

export default function ProductDetail({ product, related }: Props) {
  const searchParams = useSearchParams()
  const images = product.images as string[]
  const variants = product.variants as any[] || []
  const specs = (product.specs as Record<string, string>) || {}
  const mainColor =
    specs['Colour'] || specs['Color'] || specs['colour'] || specs['color'] || specs['Main Colour'] || ''
  const mainFabric =
    specs['Fabric'] || specs['Material'] || specs['fabric'] || specs['material'] || specs['Main Fabric'] || ''

  const allOptions = [
    {
      isBase: true,
      label: mainColor ? `Main (${mainColor})` : 'Main',
      color: mainColor,
      fabric: mainFabric,
      price: product.price,
      mrp: product.mrp,
      stock: product.stock,
      images: images,
      image: images[0]
    },
    ...variants
  ]

  const searchV = searchParams.get('v')
  const initialVariant = searchV
    ? allOptions.find(v => (v.label || v.color || v.packSize) === searchV)
    : allOptions[0]

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<any>(initialVariant || allOptions[0])
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [isTransitioningPhoto, setIsTransitioningPhoto] = useState(false)

  useEffect(() => {
    if (!searchV) {
      setSelectedVariant(allOptions[0])
      setSelectedImage(0)
      return
    }
    const matched = allOptions.find(v => (v.label || v.color || v.packSize) === searchV)
    if (matched) {
      setSelectedVariant(matched)
      setSelectedImage(0)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchV, product.id])

  const runSilkTransition = (updateFn: () => void) => {
    if (
      typeof document !== 'undefined' &&
      'startViewTransition' in document &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    ) {
      setIsTransitioningPhoto(true)
      const transition = (document as any).startViewTransition(() => {
        flushSync(updateFn)
      })
      Promise.resolve(transition?.finished)
        .catch(() => {})
        .finally(() => setIsTransitioningPhoto(false))
    } else {
      updateFn()
    }
  }
  const { addItem } = useCartStore()
  const { items: wishlistItems, toggleItem: toggleWishlist } = useWishlistStore()
  const [wishlistMounted, setWishlistMounted] = useState(false)
  const [wishlistNotice, setWishlistNotice] = useState('')

  useEffect(() => {
    setWishlistMounted(true)
  }, [])

  const selectedVariantLabel =
    selectedVariant && !selectedVariant.isBase
      ? selectedVariant.label || selectedVariant.color || selectedVariant.packSize || ''
      : ''
  const activeSlug = selectedVariantLabel
    ? `${product.slug}?v=${encodeURIComponent(selectedVariantLabel)}`
    : product.slug
  const activeTitle = selectedVariantLabel
    ? `${product.title} - ${selectedVariantLabel}`
    : product.title

  useEffect(() => {
    setWishlistNotice('')
  }, [activeSlug])

  const isSaved =
    wishlistMounted &&
    wishlistItems.some((item) => ((item.slug || '').trim() || item.productId) === (activeSlug || product.id))
  const activeColor = selectedVariant?.isBase
    ? mainColor
    : selectedVariant?.color || selectedVariant?.label || ''
  const activeFabric = selectedVariant?.fabric || mainFabric
  const reviews = (product as any).reviews || []
  const discount = product.mrp ? getDiscountPercent(product.price, product.mrp) : 0
  const isClothes = true
  const isSaree = true

  useEffect(() => {
    trackViewContent({
      content_name: product.title,
      content_ids: [product.id],
      value: product.price,
      currency: 'INR',
    })
  }, [product.id, product.title, product.price])

  const handleAddToCart = (openDrawer = true) => {
    const finalPrice = Number(selectedVariant?.price) > 0 ? Number(selectedVariant.price) : product.price
    const finalImage = (selectedVariant?.images && selectedVariant.images[0]) || selectedVariant?.image || images[0] || ''

    addItem({
      productId: product.id,
      title: product.title,
      price: finalPrice,
      image: finalImage,
      variant: selectedVariant?.isBase ? undefined : selectedVariant,
      quantity,
      slug: product.slug,
      category: product.category,
    }, { openDrawer })

    trackAddToCart({
      content_name: product.title,
      content_ids: [product.id],
      value: finalPrice,
      currency: 'INR',
    })
  }

  const whatsappMsg = `Hi DRS TRADERS! I'm interested in: ${product.title} (₹${product.price}). Please share more details.`

  const tabs = [
    { id: 'description', label: 'Description' },
    { id: 'specs', label: isSaree ? 'Fabric & Specs' : 'Specifications' },
    { id: 'care', label: isSaree ? 'Care Instructions' : 'Usage Guide' },
    { id: 'shipping', label: 'Shipping & Returns' },
    { id: 'reviews', label: `Reviews (${product.reviewCount})` },
  ]
  
  const variantImages = selectedVariant?.images?.length ? selectedVariant.images : (selectedVariant?.image ? [selectedVariant.image] : null)
  const displayImages = variantImages || images
  const currentImage = displayImages[selectedImage] || displayImages[0] || ''

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 pb-32 sm:pb-16">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm text-gray-500 mb-6 flex-wrap">
        <Link href="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link href="/sarees" className="hover:text-brand-600 font-medium">
          Sarees
        </Link>
        <>
          <ChevronRight className="w-3.5 h-3.5" />
          <Link
            href={
              getSareeCollectionSlug(product)
                ? `/sarees?collection=${getSareeCollectionSlug(product)}`
                : '/sarees'
            }
            className="hover:text-brand-600 font-medium"
          >
            {getSareeDisplayLabel(product)}
          </Link>
        </>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-gray-900 font-semibold line-clamp-1">{product.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
        {/* Image Gallery */}
        <div className={`w-full ${isClothes ? 'max-w-sm sm:max-w-md' : 'max-w-lg'} mx-auto`}>
          <div className={`relative w-full ${isClothes ? 'aspect-[3/4] sm:aspect-[4/5] lg:aspect-[9/16] max-h-[68dvh] sm:max-h-[580px]' : 'h-72 sm:h-96 md:h-[420px] max-h-[440px] aspect-square'} rounded-2xl overflow-hidden bg-stone-50 border border-stone-200/80 mb-3 flex items-center justify-center p-2.5 sm:p-4 shadow-sm`}>
            <img
              src={getImageUrl(currentImage)}
              alt={product.title}
              decoding="async"
              style={
                isTransitioningPhoto
                  ? { viewTransitionName: 'saree-main-photo', transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }
                  : { transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }
              }
              className="w-full h-full object-contain object-center transition-transform duration-500 hover:scale-[1.03]"
              onError={(e) => {
                const img = e.currentTarget as HTMLImageElement
                img.onerror = null
                img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
              }}
            />
            {discount > 0 && (
              <div className="absolute top-4 left-4 px-3 py-1 bg-emerald-600 text-white text-xs sm:text-sm font-bold rounded-full shadow-sm">
                {discount}% OFF
              </div>
            )}
          </div>
          {displayImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1 justify-center sm:justify-start no-scrollbar" style={{ scrollbarWidth: 'none' }}>
              {displayImages.map((img: string, i: number) => (
                <button key={i} onClick={() => runSilkTransition(() => setSelectedImage(i))}
                  className={`relative ${isClothes ? 'w-14 h-24 sm:w-16 sm:h-28 aspect-[9/16]' : 'w-16 h-16 sm:w-18 sm:h-18 aspect-square'} rounded-xl overflow-hidden flex-shrink-0 border-2 bg-stone-50 p-1 flex items-center justify-center transition-all ${
                    i === selectedImage ? (isClothes ? 'border-brand-600 shadow-sm ring-2 ring-brand-100 scale-[1.03]' : 'border-emerald-600 shadow-sm ring-2 ring-emerald-100') : 'border-stone-200 hover:border-stone-400'
                  }`}>
                  <img src={getImageUrl(img)} alt={`${product.title} ${i + 1}`} decoding="async" className="w-full h-full object-contain object-center" onError={(e) => { const el = e.currentTarget as HTMLImageElement; el.onerror = null; el.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80' }} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="bg-white/95 backdrop-blur-md lg:bg-transparent lg:backdrop-blur-none rounded-2xl p-4 sm:p-5 lg:p-0 border border-stone-200/70 lg:border-0 shadow-xs lg:shadow-none">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3 mb-3.5">
            <h1 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 leading-snug break-words md:min-w-0 md:flex-1">{product.title}</h1>
            <div className="flex items-center flex-wrap gap-2 flex-shrink-0">
              <button
                type="button"
                aria-pressed={isSaved}
                aria-label={`Save ${activeTitle} to wishlist`}
                onClick={() => {
                  const nowSaved = toggleWishlist({
                    productId: product.id,
                    title: activeTitle,
                    slug: activeSlug,
                    price: selectedVariant?.price || product.price,
                    mrp: selectedVariant?.mrp || product.mrp,
                    image: currentImage || images[0] || '',
                    variant: selectedVariant?.isBase ? undefined : selectedVariant,
                    subcategory: product.subcategory,
                    category: product.category,
                  })
                  setWishlistNotice(nowSaved ? 'Saved to your wishlist!' : 'Removed from saved sarees.')
                }}
                className={`inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-all active:scale-95 ${
                  isSaved
                    ? 'bg-rose-50 text-rose-700 border-rose-200 shadow-xs'
                    : 'bg-white text-stone-700 border-stone-200 hover:border-rose-300 hover:text-rose-600'
                }`}
              >
                <Heart className={`w-4 h-4 ${isSaved ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>
              <ShareSareeButton
                title={activeTitle}
                slug={activeSlug}
                price={selectedVariant?.price || product.price}
                variant="pill"
                className="flex-shrink-0"
              />
            </div>
          </div>
          {wishlistNotice && (
            <p role="status" aria-live="polite" className="text-xs font-medium text-rose-700 mb-2">
              {wishlistNotice}
            </p>
          )}

          {/* Rating */}
          <div className="flex items-center gap-3 mb-4">
            {product.reviewCount > 0 ? (
              <>
                <div className="flex">
                  {[1,2,3,4,5].map(s => (
                    <Star key={s} className={`w-4 h-4 ${ s <= Math.round(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-gray-200' }`} />
                  ))}
                </div>
                <span className="text-sm text-gray-600 font-medium">
                  {product.rating.toFixed(1)} ({product.reviewCount} {product.reviewCount === 1 ? 'review' : 'reviews'})
                </span>
              </>
            ) : (
              <span className="text-xs text-amber-800 bg-amber-50 px-3 py-1 rounded-full font-semibold border border-amber-200">
                ★ No customer reviews yet — Be the first to review!
              </span>
            )}
            {product.isBestseller && <span className="badge-bestseller">🔥 Bestseller</span>}
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-4">
            <span className={`text-3xl font-bold ${ isSaree ? 'text-saree-primary' : 'text-cocopeat-primary' }`}>
              {formatPrice(selectedVariant?.price || product.price)}
            </span>
            {((selectedVariant?.mrp || product.mrp) > (selectedVariant?.price || product.price)) && (
              <>
                <span className="text-lg text-gray-400 line-through">{formatPrice(selectedVariant?.mrp || product.mrp)}</span>
                <span className="badge-discount">{getDiscountPercent(selectedVariant?.price || product.price, selectedVariant?.mrp || product.mrp)}% OFF</span>
              </>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-4">Inclusive of all taxes. GST invoice available.</p>

          {/* Stock */}
          <div className={`flex items-center gap-2 mb-4 text-sm font-medium ${
            (selectedVariant?.stock ?? product.stock) > 10 ? 'text-green-600' : (selectedVariant?.stock ?? product.stock) > 0 ? 'text-orange-500' : 'text-red-500'
          }`}>
            <Package className="w-4 h-4" />
            {(selectedVariant?.stock ?? product.stock) > 10 ? 'In Stock' : (selectedVariant?.stock ?? product.stock) > 0 ? `Only ${selectedVariant?.stock ?? product.stock} left!` : 'Out of Stock'}
          </div>

          {/* Selected Variation Colour & Fabric Details */}
          {(activeColor || activeFabric) && (
            <div className="flex flex-wrap gap-2 mb-4">
              {activeColor && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-50 border border-purple-200/80 text-xs font-medium text-purple-900">
                  <span className="text-purple-600 font-semibold">Colour:</span>
                  <span>{activeColor}</span>
                </span>
              )}
              {activeFabric && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 border border-amber-200/80 text-xs font-medium text-amber-950">
                  <span className="text-amber-700 font-semibold">Fabric:</span>
                  <span>{activeFabric}</span>
                </span>
              )}
            </div>
          )}

          {/* Variants */}
          {variants.length > 0 && (
            <div className="mb-6">
              <label className="text-sm font-semibold text-gray-900 mb-3 block">
                Selected Option: <span className="font-normal text-gray-600">{selectedVariant?.label || selectedVariant?.color || selectedVariant?.packSize || 'Main'}</span>
              </label>
              <div className="flex flex-wrap gap-3">
                {allOptions.map((v: any, i: number) => {
                  const label = v.label || v.color || v.packSize || `Option ${i+1}`
                  const key = JSON.stringify(v)
                  const isSelected = JSON.stringify(selectedVariant) === key
                  const imgThumb = (v.images && v.images[0]) || v.image

                  return (
                    <button key={i}
                      type="button"
                      onClick={() => runSilkTransition(() => { setSelectedVariant(v); setSelectedImage(0); })}
                      className={`relative overflow-hidden flex flex-col flex-shrink-0 w-[86px] sm:w-[96px] bg-white transition-all text-left group ${
                        isSelected 
                          ? `border-2 ${isSaree ? 'border-saree-primary shadow-sm' : 'border-cocopeat-primary shadow-sm'} rounded-lg`
                          : 'border border-gray-300 rounded-lg hover:border-gray-400 hover:shadow-sm'
                      }`}>
                      {imgThumb ? (
                        <>
                          <div className={`w-full ${isSaree ? 'h-28 aspect-[9/16]' : 'h-20 aspect-square'} bg-stone-50 overflow-hidden flex items-center justify-center p-1`}>
                            <img src={getImageUrl(imgThumb)} alt={label} decoding="async" className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300" onError={(e) => { const el = e.currentTarget as HTMLImageElement; el.onerror = null; el.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80' }} />
                          </div>
                          <div className="w-full h-[1px] bg-gray-200" />
                          <div className="px-1.5 py-1.5 flex flex-col items-start w-full bg-white">
                            <span className="text-[11px] font-semibold text-gray-800 truncate w-full leading-tight mb-0.5" title={label}>
                              {label}
                            </span>
                            <span className="text-xs font-bold text-gray-900 leading-tight">
                              {formatPrice(v.price || product.price)}
                            </span>
                            {((v.mrp || product.mrp) > (v.price || product.price)) && (
                              <span className="text-[10px] text-gray-500 line-through leading-tight mt-0.5">
                                {formatPrice(v.mrp || product.mrp)}
                              </span>
                            )}
                          </div>
                        </>
                      ) : (
                        <div className="p-2.5 flex flex-col items-start justify-center h-full w-full">
                          <span className="text-[11px] font-medium text-gray-800 line-clamp-2 leading-tight mb-1">{label}</span>
                          <span className="text-xs font-bold text-gray-900 leading-tight">
                            {formatPrice(v.price || product.price)}
                          </span>
                          {((v.mrp || product.mrp) > (v.price || product.price)) && (
                            <span className="text-[10px] text-gray-500 line-through leading-tight mt-0.5">
                              {formatPrice(v.mrp || product.mrp)}
                            </span>
                          )}
                        </div>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="flex items-center gap-3 mb-6">
            <label className="text-sm font-semibold text-gray-700">Qty:</label>
            <div className="flex items-center border border-gray-200 rounded-xl bg-white">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} aria-label="Decrease quantity" className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-50 rounded-l-xl font-bold">−</button>
              <span className="px-4 py-2 font-medium min-w-[40px] text-center">{quantity}</span>
              <button onClick={() => setQuantity(Math.min(Math.max(1, selectedVariant?.stock ?? product.stock), quantity + 1))} aria-label="Increase quantity" className="min-w-[44px] min-h-[44px] flex items-center justify-center hover:bg-gray-50 rounded-r-xl font-bold">+</button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <button onClick={() => handleAddToCart(true)} disabled={(selectedVariant?.stock ?? product.stock) === 0}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold transition-all ${
                (selectedVariant?.stock ?? product.stock) === 0 ? 'bg-gray-100 text-gray-400' : isSaree ? 'btn-saree' : 'btn-cocopeat'
              }`}>
              <ShoppingCart className="w-5 h-5" />
              {(selectedVariant?.stock ?? product.stock) === 0 ? 'Out of Stock' : 'Add to Cart'}
            </button>
            <Link href={(selectedVariant?.stock ?? product.stock) === 0 ? '#' : "/checkout"} onClick={(e) => { if ((selectedVariant?.stock ?? product.stock) === 0) { e.preventDefault(); return; } handleAddToCart(false); }}
              className={`flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold border-2 transition-all ${
                (selectedVariant?.stock ?? product.stock) === 0 ? 'border-gray-200 text-gray-400 cursor-not-allowed opacity-50' :
                isSaree ? 'border-saree-primary text-saree-primary hover:bg-saree-light' : 'border-cocopeat-primary text-cocopeat-primary hover:bg-cocopeat-light'
              }`}>
              <Zap className="w-5 h-5" />
              Buy Now
            </Link>
          </div>

          <a href={`https://wa.me/916374966736?text=${encodeURIComponent(whatsappMsg)}`}
            target="_blank" rel="noopener noreferrer"
            className="btn-whatsapp w-full mb-6">
            <MessageCircle className="w-5 h-5" />
            Chat on WhatsApp for Query
          </a>

          {/* Trust Features */}
          <div className="grid grid-cols-3 gap-3 border-t border-gray-100 pt-4">
            <div className="text-center text-xs">
              <Shield className="w-5 h-5 text-blue-500 mx-auto mb-1" />
              Secure Payment
            </div>
            <div className="text-center text-xs">
              <Package className="w-5 h-5 text-green-500 mx-auto mb-1" />
              Pan-India Shipping
            </div>
            <div className="text-center text-xs">
              <RefreshCw className="w-5 h-5 text-orange-500 mx-auto mb-1" />
              7-Day Returns
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-12">
        <div className="flex gap-1 overflow-x-auto border-b border-gray-200 mb-6">
          {tabs.map(tab => (
            <button key={tab.id} onClick={() => runSilkTransition(() => setActiveTab(tab.id))}
              className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.id
                  ? isSaree ? 'border-saree-primary text-saree-primary' : 'border-cocopeat-primary text-cocopeat-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}>
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ viewTransitionName: 'saree-tab-panel' }}>
        {activeTab === 'description' && (
          <p className="text-gray-700 leading-relaxed">{product.description}</p>
        )}

        {activeTab === 'specs' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(specs).map(([k, v]) => (
              <div key={k} className="flex gap-3 p-3 bg-gray-50 rounded-lg min-w-0">
                <span className="font-medium text-gray-700 w-28 sm:w-36 flex-shrink-0 capitalize">{k.replace(/_/g, ' ')}:</span>
                <span className="text-gray-600 min-w-0 break-words flex-1">{v as string}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'care' && (
          <p className="text-gray-700 leading-relaxed">{(product as any).careUsage || 'Please follow standard care instructions.'}</p>
        )}

        {activeTab === 'shipping' && (
          <div className="space-y-3 text-gray-700">
            <div className="p-4 bg-blue-50 rounded-xl"><strong>Standard Shipping:</strong> 5–7 business days · ₹79 (Free above ₹999)</div>
            <div className="p-4 bg-purple-50 rounded-xl"><strong>Express Shipping:</strong> 2–3 business days · ₹149</div>
            <div className="p-4 bg-green-50 rounded-xl"><strong>Returns:</strong> 7-day easy return policy. WhatsApp us at 6374966736.</div>
          </div>
        )}

        {activeTab === 'reviews' && (
          <ProductReviewSection
            productId={product.id}
            productSlug={product.slug}
            initialReviews={reviews}
            currentRating={product.rating}
            totalReviewCount={product.reviewCount}
          />
        )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <div className="mt-12">
          <h2 className="section-title mb-6">Related Products</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}

      {/* Mobile Sticky Purchase Action Bar */}
      <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md px-3.5 py-2.5 border-t border-stone-200 shadow-2xl flex items-center justify-between gap-2.5 pb-[max(10px,env(safe-area-inset-bottom,0px))]">
        <div className="flex flex-col min-w-0">
          <span className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">Total Price</span>
          <span className="font-sans font-extrabold text-base text-stone-900 leading-tight">
            {formatPrice((selectedVariant?.price || product.price) * quantity)}
          </span>
        </div>
        <div className="flex items-center gap-2 flex-1 max-w-[240px]">
          <button
            onClick={() => handleAddToCart(true)}
            disabled={(selectedVariant?.stock ?? product.stock) === 0}
            className={`flex-1 py-2 px-2.5 rounded-full text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1 ${
              (selectedVariant?.stock ?? product.stock) === 0
                ? 'bg-stone-200 text-stone-400'
                : 'bg-stone-900 text-white active:scale-95'
            }`}
          >
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>{(selectedVariant?.stock ?? product.stock) === 0 ? 'Out of Stock' : 'Add to Bag'}</span>
          </button>
          <Link
            href={(selectedVariant?.stock ?? product.stock) === 0 ? '#' : "/checkout"}
            onClick={(e) => {
              if ((selectedVariant?.stock ?? product.stock) === 0) {
                e.preventDefault();
                return;
              }
              handleAddToCart(false);
            }}
            className={`flex-1 py-2 px-2.5 rounded-full text-xs font-bold text-center transition-all shadow-sm flex items-center justify-center gap-1 ${
              (selectedVariant?.stock ?? product.stock) === 0
                ? 'bg-stone-100 text-stone-300 pointer-events-none'
                : isSaree
                ? 'saree-gradient text-white active:scale-95'
                : 'cocopeat-gradient text-white active:scale-95'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Buy Now</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
