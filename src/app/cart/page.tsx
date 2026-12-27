'use client'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import { useCartStore } from '@/store/cart'
import Link from 'next/link'
import { Trash2, Minus, Plus, ShoppingBag, ArrowRight, Tag } from 'lucide-react'
import { formatPrice, getImageUrl, formatVariantSummary } from '@/lib/utils'
import { useState, useEffect } from 'react'
import { usePublicSettings } from '@/hooks/usePublicSettings'

export default function CartPage() {
  const { settings: storeSettings } = usePublicSettings()
  const { items, removeItem, updateQuantity, getSubtotal, getTotal, discount, couponCode, applyCoupon, removeCoupon } = useCartStore()
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponLoading, setCouponLoading] = useState(false)
  const [availableCoupons, setAvailableCoupons] = useState<Array<{ id: string; code: string; type: string; value: number }>>([])
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    fetch('/api/coupons', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.coupons)) setAvailableCoupons(d.coupons)
      })
      .catch(() => {})
  }, [])

  const subtotal = getSubtotal()
  const total = getTotal()
  const shippingFee = subtotal >= storeSettings.shippingFreeAbove ? 0 : storeSettings.shippingStandardFee
  const finalTotal = total + shippingFee

  const applyCouponCode = async () => {
    if (!couponInput) return
    setCouponLoading(true); setCouponError('')
    try {
      const res = await fetch('/api/coupons/validate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: couponInput, orderAmount: subtotal }) })
      const data = await res.json()
      if (data.valid) { applyCoupon(couponInput, data.discount) } else { setCouponError(data.message || 'Invalid coupon code') }
    } catch { setCouponError('Failed to validate coupon') }
    setCouponLoading(false)
  }

  if (!isClient) {
    return (
      <>
        <Header />
        <main className="min-h-[100dvh] bg-gray-50 py-8">
          <div className="max-w-6xl mx-auto px-4 animate-pulse space-y-4">
            <div className="h-8 w-48 bg-gray-200 rounded-lg" />
            <div className="h-44 bg-white rounded-2xl border border-gray-200" />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  if (items.length === 0) return (
    <>
      <Header />
      <main className="min-h-screen flex items-center justify-center py-12">
        <div className="text-center px-4">
          <ShoppingBag className="w-20 h-20 text-gray-200 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 mb-6">Explore our handpicked silk, Banarasi, Kubera Pattu, and cotton sarees!</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/sarees" className="btn-saree">Explore Saree Collections</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )

  return (
    <>
      <Header />
      <main className="min-h-[100dvh] bg-gray-50 py-4 sm:py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-32">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Shopping Cart ({items.length} {items.length === 1 ? 'item' : 'items'})</h1>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item, i) => (
                <div key={i} className="card p-4 flex gap-4">
                  <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-stone-50 border border-stone-200/80 p-1 flex items-center justify-center">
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
                  <div className="flex-1 min-w-0">
                    <Link href={`/products/${item.slug}`} className="font-medium text-gray-900 hover:text-brand-600 line-clamp-2">{item.title}</Link>
                    {(() => {
                      const varSummary = formatVariantSummary(item.variant)
                      return varSummary ? <p className="text-xs text-gray-500 mt-0.5 truncate">{varSummary}</p> : null
                    })()}
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3">
                      <div className="flex items-center border rounded-xl bg-white">
                        <button onClick={() => updateQuantity(item.productId, item.quantity - 1, JSON.stringify(item.variant))} aria-label="Decrease quantity" className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-l-xl"><Minus className="w-3.5 h-3.5" /></button>
                        <span className="px-3 text-sm font-semibold min-w-[32px] text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.productId, item.quantity + 1, JSON.stringify(item.variant))} aria-label="Increase quantity" className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 rounded-r-xl"><Plus className="w-3.5 h-3.5" /></button>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold">{formatPrice(item.price * item.quantity)}</span>
                        <button onClick={() => removeItem(item.productId, JSON.stringify(item.variant))} aria-label="Remove item" className="p-2 text-gray-400 hover:text-red-500 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-4">
              <div className="card p-4">
                <h3 className="font-semibold mb-3 flex items-center gap-2"><Tag className="w-4 h-4" /> Coupon Code</h3>
                {couponCode ? (
                  <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                    <span className="text-green-700 text-sm font-medium">{couponCode} applied</span>
                    <button onClick={removeCoupon} className="text-red-500 text-xs hover:underline">Remove</button>
                  </div>
                ) : (
                  <div className="flex flex-col xs:flex-row gap-2">
                    <input value={couponInput} onChange={e => setCouponInput(e.target.value.toUpperCase())} placeholder="Enter code" className="input-field flex-1" />
                    <button onClick={applyCouponCode} disabled={couponLoading} className="btn-primary text-sm px-5">{couponLoading ? '...' : 'Apply'}</button>
                  </div>
                )}
                {couponError && <p className="text-red-500 text-xs mt-1">{couponError}</p>}
                {!couponCode && availableCoupons.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {availableCoupons.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={async () => {
                          setCouponLoading(true)
                          setCouponError('')
                          try {
                            const res = await fetch('/api/coupons/validate', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({ code: c.code, orderAmount: subtotal }),
                            })
                            const data = await res.json()
                            if (data.valid) applyCoupon(data.code || c.code, data.discount)
                            else setCouponError(data.message || 'Not eligible for current subtotal')
                          } catch {
                            setCouponError('Failed to validate coupon')
                          } finally {
                            setCouponLoading(false)
                          }
                        }}
                        className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[11px] font-bold text-purple-800 transition-colors"
                      >
                        {c.code} ({c.type === 'percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`})
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="card p-4 space-y-3">
                <h3 className="font-semibold">Order Summary</h3>
                <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-sm text-green-600"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
                <div className="flex justify-between text-sm"><span className="text-gray-600">Shipping</span><span>{shippingFee === 0 ? <span className="text-green-600">FREE</span> : formatPrice(shippingFee)}</span></div>
                {shippingFee > 0 && <p className="text-xs text-gray-500">Add {formatPrice(Math.max(0, storeSettings.shippingFreeAbove - subtotal))} more for free shipping</p>}
                <div className="flex justify-between font-bold text-lg border-t pt-3"><span>Total</span><span>{formatPrice(finalTotal)}</span></div>
                <Link href="/checkout" className="btn-primary w-full flex items-center gap-2 justify-center">Proceed to Checkout <ArrowRight className="w-4 h-4" /></Link>
                <p className="text-center text-xs text-gray-500">
                  {storeSettings.codEnabled ? 'UPI · Cards · COD Available' : 'UPI · Cards · Net Banking Available'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
