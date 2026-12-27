'use client'
import { useState, useEffect, useRef } from 'react'
import { useSession } from 'next-auth/react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { useCartStore } from '@/store/cart'
import { useRouter } from 'next/navigation'
import { formatPrice, formatVariantSummary, sanitizeOrderVariantForStorage } from '@/lib/utils'
import { trackInitiateCheckout, trackPurchase } from '@/lib/fpixel'
import { usePublicSettings } from '@/hooks/usePublicSettings'
import { Check, Loader2, Tag } from 'lucide-react'

const STEPS = ['Contact', 'Shipping', 'Payment']

declare global { interface Window { Razorpay: any } }

export default function CheckoutPage() {
  const { data: session } = useSession()
  const { settings: storeSettings } = usePublicSettings()
  const { items, getTotal, getSubtotal, discount, couponCode, applyCoupon, removeCoupon, clearCart } = useCartStore()
  const router = useRouter()
  const [step, setStep] = useState(0)
  const [loading, setLoading] = useState(false)
  const [paymentMode, setPaymentMode] = useState<'razorpay' | 'cod'>('razorpay')
  const [contact, setContact] = useState({ name: '', phone: '', email: '' })
  const [shipping, setShipping] = useState({ line1: '', line2: '', city: '', state: '', pincode: '', landmark: '' })
  const [shippingMethod, setShippingMethod] = useState<'standard' | 'express'>('standard')
  const [gstInvoice, setGstInvoice] = useState(false)
  const [gstNumber, setGstNumber] = useState('')
  const [couponInput, setCouponInput] = useState('')
  const [couponError, setCouponError] = useState('')
  const [couponChecking, setCouponChecking] = useState(false)
  const [availableCoupons, setAvailableCoupons] = useState<Array<{ id: string; code: string; type: string; value: number; minOrder: number }>>([])

  const subtotal = getSubtotal()
  const total = getTotal()
  const shippingFee =
    shippingMethod === 'express'
      ? storeSettings.shippingExpressFee
      : subtotal >= storeSettings.shippingFreeAbove
      ? 0
      : storeSettings.shippingStandardFee
  const finalTotal = total + shippingFee
  const [isClient, setIsClient] = useState(false)
  const pendingRazorpayOrderRef = useRef<{ signature: string; order: any } | null>(null)

  const checkoutSignature = JSON.stringify({
    items: items.map((i) => ({ productId: i.productId, variant: i.variant, quantity: i.quantity })),
    shippingMethod,
    couponCode,
    paymentMode,
    finalTotal,
  })

  useEffect(() => { 
    setIsClient(true)
  }, [])

  // Pre-fill customer details from active session when empty
  useEffect(() => {
    if (!session?.user) return
    const userEmail =
      session.user.email && !session.user.email.toLowerCase().endsWith('@drstraders.local')
        ? session.user.email
        : ''
    const rawDigits = String((session.user as any)?.phone || '').replace(/[^0-9]/g, '').slice(-10)
    const userPhone = /^[6-9]\d{9}$/.test(rawDigits) ? rawDigits : ''
    setContact((prev) => ({
      name: prev.name || session.user?.name || '',
      phone: prev.phone || userPhone,
      email: prev.email || userEmail,
    }))
  }, [session])

  // Enforce COD disabled setting in checkout UI
  useEffect(() => {
    if (!storeSettings.codEnabled && paymentMode === 'cod') {
      setPaymentMode('razorpay')
    }
  }, [storeSettings.codEnabled, paymentMode])

  // Load live admin coupons for 1-tap apply in checkout
  useEffect(() => {
    let cancelled = false
    fetch('/api/coupons', { cache: 'no-store' })
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled && Array.isArray(d.coupons)) {
          setAvailableCoupons(d.coupons)
        }
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!isClient || !couponCode || subtotal <= 0) return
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
  }, [isClient, couponCode, subtotal, applyCoupon, removeCoupon])

  const handleApplyCheckoutCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    const clean = couponInput.trim().toUpperCase()
    if (!clean) return
    setCouponChecking(true)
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
        setCouponError(data.message || 'Invalid coupon code')
      }
    } catch {
      setCouponError('Failed to validate coupon')
    } finally {
      setCouponChecking(false)
    }
  }

  useEffect(() => {
    if (!isClient) return
    if (items.length === 0) {
      router.push('/cart')
    } else {
      trackInitiateCheckout({
        value: finalTotal,
        num_items: items.length,
      })
    }
  }, [items.length, isClient, router, finalTotal])

  if (!isClient) {
    return (
      <>
        <Header />
        <main className="min-h-screen bg-gray-50 py-10">
          <div className="max-w-4xl mx-auto px-4 animate-pulse space-y-6">
            <div className="h-8 w-40 bg-gray-200 rounded-lg" />
            <div className="h-64 bg-white rounded-2xl border border-gray-200" />
          </div>
        </main>
        <Footer />
      </>
    )
  }

  const loadRazorpay = () => new Promise<boolean>((resolve) => {
    if (window.Razorpay) { resolve(true); return }
    const script = document.createElement('script')
    script.src = 'https://checkout.razorpay.com/v1/checkout.js'
    script.onload = () => resolve(true)
    script.onerror = () => resolve(false)
    document.body.appendChild(script)
  })

  const handlePlaceOrder = async () => {
    setLoading(true)
    try {
      let order =
        paymentMode === 'razorpay' && pendingRazorpayOrderRef.current?.signature === checkoutSignature
          ? pendingRazorpayOrderRef.current.order
          : null

      if (!order) {
        const orderData = {
          customerName: contact.name, customerPhone: contact.phone, customerEmail: contact.email,
          shippingAddr: { ...shipping, name: contact.name, phone: contact.phone },
          items: items.map(i => ({ productId: i.productId, title: i.title, image: i.image, variant: sanitizeOrderVariantForStorage(i.variant), price: i.price, quantity: i.quantity, total: i.price * i.quantity })),
          subtotal, shippingFee, shippingMethod, discount, total: finalTotal, couponCode, paymentMode, gstInvoice, gstNumber,
        }
        const res = await fetch('/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orderData) })
        const data = await res.json()
        if (!res.ok || !data.order) {
          alert(data.error || 'Failed to place order. Please check item availability.')
          setLoading(false)
          return
        }
        order = data.order
        if (paymentMode === 'razorpay') {
          pendingRazorpayOrderRef.current = { signature: checkoutSignature, order }
        }
      }

      if (paymentMode === 'cod') {
        trackPurchase({
          value: finalTotal,
          currency: 'INR',
          order_id: order.orderNumber,
          num_items: items.length,
        })
        clearCart()
        router.push(`/order-success?orderId=${order.orderNumber}`)
        return
      }

      const loaded = await loadRazorpay()
      if (!loaded) {
        alert('Could not load secure payment gateway. Please choose Cash on Delivery (COD) or reach out via WhatsApp.')
        setLoading(false)
        return
      }

      const payRes = await fetch('/api/payment/create', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ orderId: order.id }) })
      const payData = await payRes.json().catch(() => ({}))

      if (!payRes.ok || !payData.razorpayOrder) {
        alert(payData.error || 'Payment gateway could not be initialized. Please choose Cash on Delivery or contact us.')
        setLoading(false)
        return
      }

      const { razorpayOrder } = payData
      const rzpKey = payData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || ''
      if (!rzpKey) {
        alert('Online payment key is not configured yet. Please choose Cash on Delivery or contact support.')
        setLoading(false)
        return
      }

      const options = {
        key: rzpKey,
        amount: razorpayOrder.amount, 
        currency: 'INR',
        name: 'DRS TRADERS', 
        description: `Order ${order.orderNumber}`,
        order_id: razorpayOrder.id,
        prefill: { name: contact.name, email: contact.email, contact: contact.phone },
        theme: { color: '#701a75' },
        handler: async (response: any) => {
          try {
            const verifyRes = await fetch('/api/payment/verify', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...response, orderId: order.id }) })
            const verifyData = await verifyRes.json().catch(() => ({}))
            if (verifyRes.ok && verifyData.success) { 
              trackPurchase({
                value: finalTotal,
                currency: 'INR',
                order_id: order.orderNumber,
                num_items: items.length,
              })
              clearCart()
              router.push(`/order-success?orderId=${order.orderNumber}`) 
            } else {
              alert(verifyData.error || 'Payment verification failed. Please contact support.')
              setLoading(false)
            }
          } catch (vErr) {
            alert('Error verifying payment. If amount was debited, please contact us with your order ID.')
            setLoading(false)
          }
        },
        modal: {
          ondismiss: () => {
            setLoading(false)
          }
        }
      }
      const rzp = new window.Razorpay(options)
      rzp.on('payment.failed', (resp: any) => {
        alert(resp?.error?.description || 'Payment was declined or failed. Please retry.')
        setLoading(false)
      })
      rzp.open()
    } catch (err: any) { 
      alert(err?.message || 'Something went wrong processing your order. Please try again.') 
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gray-50 pb-32 overflow-x-clip">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 lg:px-8 py-6 sm:py-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-5 sm:mb-6">Checkout</h1>

          {/* Steps */}
          <div className="flex items-center w-full max-w-lg mb-6 sm:mb-8">
            {STEPS.map((s, i) => (
              <div key={s} className={`flex items-center ${i < STEPS.length - 1 ? 'flex-1 min-w-0' : 'flex-shrink-0'}`}>
                <div className={`flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full text-xs sm:text-sm font-bold flex-shrink-0 transition-colors ${
                  i < step ? 'bg-green-500 text-white' : i === step ? 'bg-brand-600 text-white' : 'bg-gray-200 text-gray-500'
                }`}>
                  {i < step ? <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> : i + 1}
                </div>
                <span className={`ml-1.5 sm:ml-2 text-xs sm:text-sm font-medium whitespace-nowrap ${ i === step ? 'text-brand-600' : 'text-gray-500' }`}>{s}</span>
                {i < STEPS.length - 1 && <div className={`mx-1.5 sm:mx-3 h-0.5 flex-1 min-w-[12px] ${ i < step ? 'bg-green-500' : 'bg-gray-200' }`} />}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
            <div className="lg:col-span-2 min-w-0">
              {/* Step 0: Contact */}
              {step === 0 && (
                <div className="card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Contact Information</h2>
                  <input placeholder="Full Name *" value={contact.name} onChange={e => setContact({...contact, name: e.target.value})} className="input-field" />
                  <input placeholder="Phone / WhatsApp * (10 digits)" value={contact.phone} onChange={e => setContact({...contact, phone: e.target.value})} className="input-field" type="tel" />
                  <input placeholder="Email (optional)" value={contact.email} onChange={e => setContact({...contact, email: e.target.value})} className="input-field" type="email" />
                  <button
                    onClick={() => {
                      const cleanDigits = contact.phone.replace(/[^0-9]/g, '')
                      const trimmedEmail = contact.email.trim()
                      if (!contact.name.trim()) {
                        alert('Please enter your full name')
                        return
                      }
                      if (cleanDigits.length < 10 || !/^[6-9]\d{9}$/.test(cleanDigits.slice(-10))) {
                        alert('Please enter a valid 10-digit Indian mobile number')
                        return
                      }
                      if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
                        alert('Please enter a valid email address or leave it blank')
                        return
                      }
                      setStep(1)
                    }}
                    className="btn-primary w-full"
                  >
                    Continue to Shipping
                  </button>
                </div>
              )}

              {/* Step 1: Shipping */}
              {step === 1 && (
                <div className="card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Shipping Address</h2>
                  <input placeholder="Address Line 1 *" value={shipping.line1} onChange={e => setShipping({...shipping, line1: e.target.value})} className="input-field" />
                  <input placeholder="Address Line 2 (optional)" value={shipping.line2} onChange={e => setShipping({...shipping, line2: e.target.value})} className="input-field" />
                  <div className="grid grid-cols-2 gap-3">
                    <input placeholder="City *" value={shipping.city} onChange={e => setShipping({...shipping, city: e.target.value})} className="input-field" />
                    <input placeholder="Pincode *" value={shipping.pincode} onChange={e => setShipping({...shipping, pincode: e.target.value})} className="input-field" type="tel" maxLength={6} />
                  </div>
                  <input placeholder="State *" value={shipping.state} onChange={e => setShipping({...shipping, state: e.target.value})} className="input-field" />
                  <input placeholder="Landmark (optional)" value={shipping.landmark} onChange={e => setShipping({...shipping, landmark: e.target.value})} className="input-field" />
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Shipping Method:</p>
                    {[
                      {
                        id: 'standard',
                        label: `Standard Delivery (${storeSettings.shippingStandardDays} days)`,
                        price: `${formatPrice(storeSettings.shippingStandardFee)} (Free above ${formatPrice(storeSettings.shippingFreeAbove)})`,
                      },
                      {
                        id: 'express',
                        label: `Express Delivery (${storeSettings.shippingExpressDays} days)`,
                        price: formatPrice(storeSettings.shippingExpressFee),
                      },
                    ].map(m => (
                      <label key={m.id} className={`flex items-center gap-3 p-3 border rounded-xl cursor-pointer ${ shippingMethod === m.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200' }`}>
                        <input type="radio" name="shipping" value={m.id} checked={shippingMethod === (m.id as any)} onChange={() => setShippingMethod(m.id as any)} />
                        <div><div className="text-sm font-medium">{m.label}</div><div className="text-xs text-gray-500">{m.price}</div></div>
                      </label>
                    ))}
                  </div>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={gstInvoice} onChange={e => setGstInvoice(e.target.checked)} /> I need a GST invoice
                  </label>
                  {gstInvoice && <input placeholder="GST Number" value={gstNumber} onChange={e => setGstNumber(e.target.value)} className="input-field" />}
                  <div className="flex gap-3">
                    <button onClick={() => setStep(0)} className="btn-secondary flex-1">Back</button>
                    <button
                      onClick={() => {
                        if (!shipping.line1.trim() || !shipping.city.trim() || !shipping.state.trim()) {
                          alert('Please fill address line 1, city, and state')
                          return
                        }
                        if (!/^\d{6}$/.test(shipping.pincode.trim())) {
                          alert('Please enter a valid 6-digit pincode')
                          return
                        }
                        if (gstInvoice && !gstNumber.trim()) {
                          alert('Please enter your GST Number or uncheck the GST invoice option')
                          return
                        }
                        setStep(2)
                      }}
                      className="btn-primary flex-1"
                    >
                      Continue to Payment
                    </button>
                  </div>
                </div>
              )}

              {/* Step 2: Payment */}
              {step === 2 && (
                <div className="card p-6 space-y-4">
                  <h2 className="font-semibold text-lg">Payment Method</h2>
                  {[
                    { id: 'razorpay', label: 'UPI / Card / Net Banking / Wallet', icon: '💳', desc: 'Powered by Razorpay — Safe & Secure' },
                    ...(storeSettings.codEnabled
                      ? [{ id: 'cod', label: 'Cash on Delivery', icon: '💵', desc: 'Pay when your order arrives' }]
                      : []),
                  ].map(m => (
                    <label key={m.id} className={`flex items-center gap-3 p-4 border rounded-xl cursor-pointer ${ paymentMode === m.id ? 'border-brand-500 bg-brand-50' : 'border-gray-200' }`}>
                      <input type="radio" name="payment" value={m.id} checked={paymentMode === (m.id as any)} onChange={() => setPaymentMode(m.id as any)} />
                      <span className="text-2xl">{m.icon}</span>
                      <div><div className="text-sm font-medium">{m.label}</div><div className="text-xs text-gray-500">{m.desc}</div></div>
                    </label>
                  ))}
                  {!storeSettings.codEnabled && (
                    <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2">
                      Cash on Delivery is currently disabled in store settings. Prepaid UPI, cards &amp; net banking are active.
                    </p>
                  )}
                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="btn-secondary flex-1">Back</button>
                    <button onClick={handlePlaceOrder} disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
                      {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : `Place Order — ${formatPrice(finalTotal)}`}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="card p-4 h-fit min-w-0">
              <h3 className="font-semibold mb-3">Order Summary</h3>
              <div className="space-y-2 mb-4">
                {items.map((item, i) => {
                  const varSummary = formatVariantSummary(item.variant)
                  return (
                  <div key={i} className="flex justify-between gap-2 text-sm">
                    <div className="flex-1 min-w-0">
                      <span className="text-gray-600 line-clamp-1">{item.title}</span>
                      {varSummary && (
                        <span className="inline-block max-w-full truncate text-[10px] text-gray-500 bg-gray-100 px-1.5 py-0.5 rounded mt-0.5">
                          {varSummary}
                        </span>
                      )}
                      <span className="text-gray-500 text-xs ml-1">× {item.quantity}</span>
                    </div>
                    <span className="font-medium ml-2 flex-shrink-0">{formatPrice(item.price * item.quantity)}</span>
                  </div>
                  )
                })}
              </div>
              <div className="border-t pt-3 space-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatPrice(subtotal)}</span></div>
                {discount > 0 && <div className="flex justify-between text-green-600"><span>Discount ({couponCode})</span><span>-{formatPrice(discount)}</span></div>}
                <div className="flex justify-between"><span className="text-gray-600">Shipping</span><span>{shippingFee === 0 ? 'FREE' : formatPrice(shippingFee)}</span></div>
                <div className="flex justify-between font-bold text-base border-t pt-2"><span>Total</span><span>{formatPrice(finalTotal)}</span></div>
              </div>

              <div className="border-t mt-4 pt-3">
                {couponCode ? (
                  <div className="flex items-center justify-between gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-xs">
                    <span className="font-bold text-emerald-800 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      {couponCode} applied
                    </span>
                    <button type="button" onClick={removeCoupon} className="text-rose-600 font-semibold hover:underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCheckoutCoupon} className="space-y-1.5">
                    <label htmlFor="checkout-coupon" className="block text-xs font-semibold text-gray-600">
                      Have a coupon code?
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="checkout-coupon"
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                        placeholder="Enter code"
                        autoCorrect="off"
                        autoCapitalize="characters"
                        className="input-field py-2 px-3 flex-1 min-w-0 uppercase font-bold"
                      />
                      <button type="submit" disabled={couponChecking} className="btn-primary py-2 px-4 text-xs flex-shrink-0">
                        {couponChecking ? '...' : 'Apply'}
                      </button>
                    </div>
                    {couponError && <p className="text-xs text-rose-600">{couponError}</p>}
                    {availableCoupons.length > 0 && (
                      <div className="pt-2 space-y-1.5">
                        <p className="text-[11px] font-semibold text-gray-500">Available Offers (tap to apply):</p>
                        <div className="flex flex-wrap gap-1.5">
                          {availableCoupons.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={async () => {
                                setCouponChecking(true)
                                setCouponError('')
                                try {
                                  const res = await fetch('/api/coupons/validate', {
                                    method: 'POST',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ code: c.code, orderAmount: subtotal }),
                                  })
                                  const data = await res.json().catch(() => ({}))
                                  if (data.valid) {
                                    applyCoupon(data.code || c.code, Number(data.discount) || 0)
                                    setCouponInput('')
                                  } else {
                                    setCouponError(data.message || 'Not eligible for current subtotal')
                                  }
                                } catch {
                                  setCouponError('Failed to validate coupon')
                                } finally {
                                  setCouponChecking(false)
                                }
                              }}
                              className="px-2.5 py-1 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 text-[11px] font-bold text-purple-800 transition-colors"
                            >
                              {c.code} · {c.type === 'percentage' ? `${c.value}% OFF` : `₹${c.value} OFF`}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}
