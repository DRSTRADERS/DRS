'use client'
import { useEffect, useState } from 'react'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import { useCartStore } from '@/store/cart'
import { X, ShoppingBag, Minus, Plus, Trash2, ShieldCheck, ArrowRight, Tag } from 'lucide-react'
import Link from 'next/link'
import { formatPrice, getImageUrl, formatVariantSummary } from '@/lib/utils'

export default function CartDrawer() {
  const { items, isOpen, closeCart, removeItem, updateQuantity, getTotal, getSubtotal, discount, couponCode, applyCoupon, removeCoupon } = useCartStore()
  const prefersReduced = useReducedMotion()
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const subtotal = getSubtotal()

  useEffect(() => {
    if (!couponCode || subtotal <= 0) return
    let cancelled = false
    fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: couponCode, orderAmount: subtotal }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return
        if (d.valid) applyCoupon(d.code || couponCode, Number(d.discount) || 0)
        else removeCoupon()
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [couponCode, subtotal, applyCoupon, removeCoupon])

  const handleApplyDrawerCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = couponInput.trim().toUpperCase()
    if (!clean) return
    setCouponLoading(true)
    setCouponError('')
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, orderAmount: subtotal }),
      })
      const data = await res.json().catch(() => ({}))
      if (data.valid) {
        applyCoupon(data.code || clean, Number(data.discount) || 0)
        setCouponInput('')
      } else {
        setCouponError(data.message || 'Invalid coupon')
      }
    } catch {
      setCouponError('Failed to check coupon')
    } finally {
      setCouponLoading(false)
    }
  }

  // Lock body scroll and listen for Escape key when cart drawer is open without colliding with Header lock
  useEffect(() => {
    if (isOpen) {
      document.body.dataset.scrollLockCart = '1'
      document.body.style.overflow = 'hidden'
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') closeCart()
      }
      window.addEventListener('keydown', handleKeyDown)
      return () => {
        delete document.body.dataset.scrollLockCart
        if (!document.body.dataset.scrollLockHeader) {
          document.body.style.overflow = ''
        }
        window.removeEventListener('keydown', handleKeyDown)
      }
    } else {
      delete document.body.dataset.scrollLockCart
      if (!document.body.dataset.scrollLockHeader) {
        document.body.style.overflow = ''
      }
    }
  }, [isOpen, closeCart])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[70]" role="dialog" aria-modal="true" aria-label="Shopping Bag">
          {/* Backdrop */}
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 bg-stone-950/60 backdrop-blur-sm" 
            onClick={closeCart} 
          />

          {/* Drawer */}
          <motion.div 
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
            className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-[#FAF9F6] shadow-2xl flex flex-col border-l border-stone-200"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 bg-white border-b border-stone-200">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-700">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif font-bold text-lg text-stone-900 leading-tight">Your Shopping Bag</h2>
                  <p className="text-[11px] text-stone-500 font-sans">
                    {items.length} {items.length === 1 ? 'item' : 'items'} selected
                  </p>
                </div>
              </div>
              <button 
                onClick={closeCart} 
                className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition-colors"
                aria-label="Close cart"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {items.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-6">
                  <div className="w-20 h-20 rounded-full bg-stone-100 border border-stone-200 flex items-center justify-center text-stone-400">
                    <ShoppingBag className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="font-serif font-bold text-stone-900 text-lg">Your bag is currently empty</p>
                    <p className="text-xs text-stone-500 mt-1 max-w-xs">
                      Discover Salem’s finest handwoven silk, Banarasi, Kubera Pattu, and linen cotton sarees.
                    </p>
                  </div>
                  <div className="flex flex-col gap-2.5 w-full mt-2">
                    <Link 
                      href="/sarees" 
                      onClick={closeCart}
                      className="w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider text-white saree-gradient hover:opacity-95 transition-opacity text-center shadow-sm"
                    >
                      Explore Saree Collections
                    </Link>
                    <Link 
                      href="/sarees?filter=bestsellers" 
                      onClick={closeCart}
                      className="w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider text-stone-800 bg-white border border-stone-200 hover:bg-stone-50 transition-colors text-center shadow-xs"
                    >
                      View Signature Bestsellers
                    </Link>
                  </div>
                </div>
              ) : (
                <AnimatePresence mode="popLayout" initial={false}>
                  {items.map((item) => {
                    const itemKey = `${item.productId}-${item.variant ? JSON.stringify(item.variant) : 'base'}`
                    return (
                      <motion.div
                        key={itemKey}
                        layout={!prefersReduced}
                        initial={prefersReduced ? false : { opacity: 0, x: 18, scale: 0.97 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 24, scale: 0.96 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="flex gap-3.5 p-3.5 rounded-2xl bg-white border border-stone-200/80 shadow-xs hover:border-amber-300/70 transition-colors"
                      >
                    <div className="relative w-20 h-24 rounded-xl overflow-hidden flex-shrink-0 bg-stone-50 border border-stone-200/80 p-1 flex items-center justify-center">
                      <img
                        src={getImageUrl(item.image || '/images/placeholder.jpg')}
                        alt={item.title}
                        className="w-full h-full object-contain p-1"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement
                          img.onerror = null
                          img.src = '/images/placeholder.jpg'
                        }}
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        <Link 
                          href={`/products/${item.slug}`} 
                          onClick={closeCart}
                          className="text-xs sm:text-sm font-medium text-stone-900 hover:text-amber-800 line-clamp-2 transition-colors"
                        >
                          {item.title}
                        </Link>
                        {(() => {
                          const varSummary = formatVariantSummary(item.variant)
                          return varSummary ? (
                            <p className="text-[11px] text-stone-500 mt-1 inline-block max-w-full truncate bg-stone-100 px-2 py-0.5 rounded-md font-medium">
                              {varSummary}
                            </p>
                          ) : null
                        })()}
                      </div>

                      <div className="flex items-center justify-between mt-3 pt-2 border-t border-stone-100">
                        <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 rounded-xl p-0.5">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1, JSON.stringify(item.variant))}
                            className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-stone-600 hover:bg-white transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-semibold w-6 text-center text-stone-900">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1, JSON.stringify(item.variant))}
                            className="w-8 h-8 sm:w-7 sm:h-7 rounded-lg flex items-center justify-center text-stone-600 hover:bg-white transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-bold text-stone-900">
                            {formatPrice(item.price * item.quantity)}
                          </span>
                          <button
                            onClick={() => removeItem(item.productId, JSON.stringify(item.variant))}
                            className="icon-hit-target p-2 text-stone-400 hover:text-red-500 transition-colors"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                    )
                  })}
                </AnimatePresence>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && (
              <div className="border-t border-stone-200 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))] bg-white shadow-[0_-8px_20px_-5px_rgba(0,0,0,0.04)] space-y-3.5">
                {couponCode ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5" />
                      {couponCode} applied
                    </span>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      className="text-rose-600 font-semibold hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyDrawerCoupon} className="space-y-1">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Coupon code"
                        aria-label="Coupon code"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        className="flex-1 min-w-0 px-3 py-2 rounded-xl border border-stone-200 text-base sm:text-xs font-semibold uppercase focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500"
                      />
                      <button
                        type="submit"
                        disabled={couponLoading}
                        className="px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-purple-900 text-white text-xs font-bold flex-shrink-0"
                      >
                        {couponLoading ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && <p className="text-[11px] text-rose-600">{couponError}</p>}
                  </form>
                )}

                {discount > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-emerald-700 font-medium">Promotional Discount</span>
                    <span className="text-emerald-700 font-bold">-{formatPrice(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between items-baseline">
                  <span className="text-xs uppercase tracking-wider text-stone-500 font-medium">Estimated Subtotal</span>
                  <span className="font-serif font-bold text-xl text-stone-900">{formatPrice(getTotal())}</span>
                </div>

                <div className="flex items-center justify-center gap-1.5 text-[11px] text-stone-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Tax included • Calculated shipping at checkout</span>
                </div>

                <Link
                  href="/checkout"
                  onClick={closeCart}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-semibold text-white bg-stone-900 hover:bg-stone-800 transition-all shadow-md active:scale-[0.99]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link 
                  href="/cart" 
                  onClick={closeCart}
                  className="block text-center text-xs font-semibold tracking-wider uppercase text-stone-500 hover:text-stone-900 transition-colors"
                >
                  Review Full Cart
                </Link>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
