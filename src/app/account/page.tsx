'use client'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState, useCallback } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ShareSareeButton from '@/components/ui/ShareSareeButton'
import { useCartStore } from '@/store/cart'
import { useWishlistStore } from '@/store/wishlist'
import {
  LogOut,
  Package,
  User,
  Sparkles,
  ArrowRight,
  ShoppingBag,
  Tag,
  Copy,
  Check,
  Loader2,
  Percent,
  Truck,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
  Heart,
  Trash2,
} from 'lucide-react'
import Link from 'next/link'
import { formatPrice, parseJSON, getImageUrl, formatVariantSummary } from '@/lib/utils'
import { Product } from '@/types'

interface PublicCoupon {
  id: string
  code: string
  type: 'percentage' | 'fixed' | string
  value: number
  minOrder: number
  expiresAt: string | null
}

export default function AccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { addItem, getSubtotal, couponCode, discount, applyCoupon, removeCoupon } = useCartStore()
  const { items: rawWishlistItems, toggleItem: toggleWishlist, removeItem: removeWishlistItem } = useWishlistStore()
  const [wishlistMounted, setWishlistMounted] = useState(false)
  const [sarees, setSarees] = useState<Product[]>([])

  useEffect(() => {
    setWishlistMounted(true)
  }, [])

  const wishlistItems = wishlistMounted ? rawWishlistItems : []
  const [orders, setOrders] = useState<any[]>([])
  const [availableCoupons, setAvailableCoupons] = useState<PublicCoupon[]>([])
  const [couponInput, setCouponInput] = useState('')
  const [couponStatus, setCouponStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [copiedTrackingId, setCopiedTrackingId] = useState<string | null>(null)
  const [refreshingOrders, setRefreshingOrders] = useState(false)
  const [loadingData, setLoadingData] = useState(true)

  const refreshOrders = useCallback(async (showSpinner = false) => {
    if (showSpinner) setRefreshingOrders(true)
    try {
      const ordRes = await fetch('/api/orders?limit=20&scope=mine', { cache: 'no-store' })
      if (ordRes.ok) {
        const oData = await ordRes.json().catch(() => ({}))
        if (Array.isArray(oData.orders)) setOrders(oData.orders)
      }
    } catch {
      // Non-blocking fallback
    } finally {
      if (showSpinner) setRefreshingOrders(false)
    }
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    let cancelled = false

    const loadDashboard = async () => {
      try {
        const [prodRes, ordRes, coupRes] = await Promise.all([
          fetch('/api/products?limit=12', { cache: 'no-store' }),
          fetch('/api/orders?limit=20&scope=mine', { cache: 'no-store' }),
          fetch('/api/coupons', { cache: 'no-store' }),
        ])
        if (!cancelled && prodRes.ok) {
          const pData = await prodRes.json().catch(() => ({}))
          if (Array.isArray(pData.products)) {
            setSarees(
              pData.products.filter(
                (p: Product) =>
                  !String(p.category || '').toLowerCase().includes('coconut') &&
                  !String(p.category || '').toLowerCase().includes('cocopeat')
              )
            )
          }
        }
        if (!cancelled && ordRes.ok) {
          const oData = await ordRes.json().catch(() => ({}))
          if (Array.isArray(oData.orders)) setOrders(oData.orders)
        }
        if (!cancelled && coupRes.ok) {
          const cData = await coupRes.json().catch(() => ({}))
          if (Array.isArray(cData.coupons)) setAvailableCoupons(cData.coupons)
        }
      } catch {
        // Non-blocking fallback
      } finally {
        if (!cancelled) setLoadingData(false)
      }
    }

    loadDashboard()

    // Auto-refresh shipping fulfillment when returning to tab or periodically every 30s
    const onFocusOrVisible = () => {
      if (document.visibilityState === 'visible') {
        refreshOrders(false)
      }
    }
    window.addEventListener('focus', onFocusOrVisible)
    document.addEventListener('visibilitychange', onFocusOrVisible)
    const pollInterval = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        refreshOrders(false)
      }
    }, 30000)

    return () => {
      cancelled = true
      window.removeEventListener('focus', onFocusOrVisible)
      document.removeEventListener('visibilitychange', onFocusOrVisible)
      window.clearInterval(pollInterval)
    }
  }, [status, refreshOrders])

  const handleApplyCouponCode = async (rawCode: string, e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const clean = rawCode.trim().toUpperCase()
    if (!clean) return

    setCouponLoading(true)
    setCouponStatus(null)
    const subtotal = getSubtotal()

    try {
      const checkAmount = subtotal > 0 ? subtotal : 0
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: clean, orderAmount: checkAmount }),
      })
      const data = await res.json().catch(() => ({}))
      if (data.valid) {
        applyCoupon(data.code || clean, Number(data.discount) || 0)
        setCouponInput('')
        setCouponStatus({
          type: 'success',
          text:
            subtotal > 0
              ? `Coupon ${data.code || clean} applied! Saving ${formatPrice(data.discount || 0)} on your bag.`
              : `Coupon ${data.code || clean} saved! Your discount will apply automatically when you add sarees to your bag.`,
        })
      } else {
        setCouponStatus({
          type: 'error',
          text: data.message || 'Invalid or ineligible coupon code.',
        })
      }
    } catch {
      setCouponStatus({ type: 'error', text: 'Could not validate coupon right now.' })
    } finally {
      setCouponLoading(false)
    }
  }

  const handleCopyCoupon = async (coupon: PublicCoupon) => {
    try {
      await navigator.clipboard.writeText(coupon.code)
      setCopiedId(coupon.id)
      setTimeout(() => setCopiedId((curr) => (curr === coupon.id ? null : curr)), 2000)
    } catch {}
  }

  if (status === 'loading' || status === 'unauthenticated') {
    return null
  }

  return (
    <>
      <Header />
      <main className="min-h-[100dvh] py-6 sm:py-10 bg-gray-50/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {/* Customer Header Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-amber-200/60 overflow-hidden">
            <div className="p-6 sm:p-8 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#1a0526] via-[#2b083d] to-[#1a0526] text-white">
              <div className="flex items-center gap-4 min-w-0">
                <div className="w-14 h-14 sm:w-16 sm:h-16 bg-amber-400/20 border border-amber-300/40 rounded-full flex items-center justify-center text-amber-300 flex-shrink-0">
                  <User className="w-7 h-7 sm:w-8 sm:h-8" />
                </div>
                <div className="min-w-0">
                  <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-amber-300 mb-0.5">
                    Customer Dashboard
                  </span>
                  <h1 className="font-serif text-xl sm:text-2xl font-bold text-white truncate">
                    {session?.user?.name || 'My Account'}
                  </h1>
                  <p className="text-xs sm:text-sm text-purple-200/80 truncate">{session?.user?.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/' })}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white/10 hover:bg-rose-600 text-white rounded-full text-xs sm:text-sm font-semibold border border-white/15 transition-colors self-start sm:self-auto"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>

            {/* Quick Links */}
            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <a
                href="#my-orders-fulfillment"
                className="flex items-start gap-4 p-5 rounded-2xl border border-stone-200/80 hover:border-amber-300 hover:shadow-md transition-all group bg-white"
              >
                <div className="p-3 bg-purple-50 text-purple-700 rounded-xl group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 mb-0.5">My Orders ({orders.length})</h2>
                  <p className="text-xs sm:text-sm text-stone-500">View live shipping status, courier &amp; tracking</p>
                </div>
              </a>

              <a
                href="#saved-sarees"
                className="flex items-start gap-4 p-5 rounded-2xl border border-stone-200/80 hover:border-rose-300 hover:shadow-md transition-all group bg-white"
              >
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 mb-0.5">Saved Sarees ({wishlistItems.length})</h2>
                  <p className="text-xs sm:text-sm text-stone-500">Your liked weaves saved for quick checkout</p>
                </div>
              </a>

              <Link
                href="/sarees"
                className="flex items-start gap-4 p-5 rounded-2xl border border-stone-200/80 hover:border-amber-300 hover:shadow-md transition-all group bg-white"
              >
                <div className="p-3 bg-amber-50 text-amber-700 rounded-xl group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 mb-0.5">Browse Saree Boutique</h2>
                  <p className="text-xs sm:text-sm text-stone-500">Kanchipuram, Banarasi, Kubera Pattu &amp; Linen Cotton</p>
                </div>
              </Link>
            </div>
          </div>

          {/* Live Orders & Shipping Fulfillment Section */}
          <section
            id="my-orders-fulfillment"
            className="bg-white rounded-3xl shadow-sm border border-purple-200/60 p-5 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-purple-50 text-purple-900 border border-purple-200 mb-2">
                  <Truck className="w-3 h-3 text-purple-700" />
                  <span>Live Order &amp; Shipping Updates</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  My Orders &amp; Fulfillment Status
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => refreshOrders(true)}
                  disabled={refreshingOrders}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-purple-50 hover:bg-purple-100 text-purple-800 border border-purple-200 transition-colors disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshingOrders ? 'animate-spin' : ''}`} />
                  <span>{refreshingOrders ? 'Refreshing...' : 'Refresh Status'}</span>
                </button>
                <Link
                  href="/track-order"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold bg-stone-100 hover:bg-stone-200 text-stone-800 transition-colors"
                >
                  <span>Track by Order ID</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>

            {loadingData ? (
              <div className="py-10 flex items-center justify-center gap-2 text-stone-500 text-sm">
                <Loader2 className="w-4 h-4 animate-spin text-purple-700" />
                <span>Loading your orders &amp; shipping status...</span>
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 sm:p-8 text-center">
                <Package className="w-8 h-8 text-stone-400 mx-auto mb-2" />
                <p className="font-semibold text-stone-800 text-sm sm:text-base">
                  No orders matched to this account yet.
                </p>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Placed an order as a guest or with another number?{' '}
                  <Link href="/track-order" className="text-purple-700 font-semibold hover:underline">
                    Track with your Order ID
                  </Link>
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {orders.map((order: any) => {
                  const normalizedStatus = String(order.status || 'placed').toLowerCase()
                  const isCancelled = normalizedStatus === 'cancelled'
                  const steps = [
                    { key: 'placed', label: 'Placed' },
                    { key: 'packed', label: 'Packed' },
                    { key: 'shipped', label: 'Shipped' },
                    { key: 'out_for_delivery', label: 'Out for Delivery' },
                    { key: 'delivered', label: 'Delivered' },
                  ]
                  const activeStepIdx = steps.findIndex((s) => s.key === normalizedStatus)
                  const historyList = Array.isArray(order.statusHistory) ? order.statusHistory : []

                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-stone-200/90 bg-gradient-to-br from-white to-purple-50/20 p-4 sm:p-6 shadow-sm space-y-4"
                    >
                      {/* Order Summary Header */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-100">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono font-bold text-sm sm:text-base text-purple-900">
                              #{order.orderNumber}
                            </span>
                            <span
                              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold capitalize border ${
                                isCancelled
                                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                                  : normalizedStatus === 'delivered'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                  : normalizedStatus === 'shipped' || normalizedStatus === 'out_for_delivery'
                                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                                  : 'bg-amber-50 text-amber-800 border-amber-200'
                              }`}
                            >
                              {isCancelled ? (
                                <XCircle className="w-3 h-3" />
                              ) : normalizedStatus === 'delivered' ? (
                                <CheckCircle2 className="w-3 h-3" />
                              ) : (
                                <Truck className="w-3 h-3" />
                              )}
                              <span>{normalizedStatus.replace(/_/g, ' ')}</span>
                            </span>
                          </div>
                          <p className="text-xs text-stone-500 mt-1">
                            Ordered on{' '}
                            {new Date(order.createdAt).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}{' '}
                            · {String(order.paymentMode || 'cod').toUpperCase()} ({order.paymentStatus})
                          </p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3">
                          <div className="text-left sm:text-right">
                            <p className="text-[11px] text-stone-400 font-medium uppercase tracking-wider">Total</p>
                            <p className="font-serif font-bold text-lg text-stone-900">
                              {formatPrice(Number(order.total) || 0)}
                            </p>
                          </div>
                          <Link
                            href={`/track-order?orderId=${encodeURIComponent(order.orderNumber)}`}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-purple-900 hover:bg-purple-800 text-white text-xs font-semibold transition-colors"
                          >
                            <span>Live Track</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>

                      {/* Shipping Fulfillment Stepper */}
                      {isCancelled ? (
                        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs text-rose-800 font-medium flex items-center gap-2">
                          <XCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                          <span>This order has been cancelled. Contact support if you need assistance.</span>
                        </div>
                      ) : (
                        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                          {steps.map((step, idx) => {
                            const completed = activeStepIdx >= idx
                            const isCurrent = activeStepIdx === idx
                            return (
                              <div key={step.key} className="flex flex-col items-center text-center">
                                <div
                                  className={`w-full h-1.5 rounded-full mb-2 transition-colors ${
                                    completed ? 'bg-purple-700' : 'bg-stone-200'
                                  }`}
                                />
                                <span
                                  className={`text-[10px] sm:text-xs font-semibold leading-tight ${
                                    isCurrent
                                      ? 'text-purple-900 font-bold'
                                      : completed
                                      ? 'text-stone-800'
                                      : 'text-stone-400'
                                  }`}
                                >
                                  {step.label}
                                </span>
                              </div>
                            )
                          })}
                        </div>
                      )}

                      {/* Courier & Tracking Info */}
                      {(order.courierName || order.trackingNumber) && (
                        <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                            <Truck className="w-4 h-4 text-blue-700 flex-shrink-0 mt-0.5 sm:mt-0" />
                            <div className="text-xs text-blue-950 min-w-0">
                              <span className="font-bold">Courier: </span>
                              <span>{order.courierName || 'Assigned Partner'}</span>
                              {order.trackingNumber && (
                                <>
                                  <span className="mx-1.5 text-blue-300">|</span>
                                  <span className="font-bold">Tracking / AWB: </span>
                                  <span className="font-mono font-semibold break-all">{order.trackingNumber}</span>
                                </>
                              )}
                            </div>
                          </div>
                          {order.trackingNumber && (
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await navigator.clipboard.writeText(order.trackingNumber)
                                  setCopiedTrackingId(order.id)
                                  setTimeout(
                                    () => setCopiedTrackingId((curr) => (curr === order.id ? null : curr)),
                                    2000
                                  )
                                } catch {}
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-blue-200 text-[11px] font-semibold text-blue-800 hover:bg-blue-100 self-start sm:self-auto"
                            >
                              {copiedTrackingId === order.id ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy AWB</span>
                                </>
                              )}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Ordered Items */}
                      {Array.isArray(order.items) && order.items.length > 0 && (
                        <div className="divide-y divide-stone-100 rounded-xl border border-stone-100 bg-white px-3.5">
                          {order.items.map((item: any) => (
                            <div key={item.id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                              <div className="flex items-center gap-2.5 min-w-0">
                                {item.image ? (
                                  <img
                                    src={getImageUrl(item.image)}
                                    alt={item.title}
                                    className="w-10 h-10 rounded-lg object-cover border border-stone-200 flex-shrink-0"
                                  />
                                ) : (
                                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-700 font-bold flex items-center justify-center flex-shrink-0">
                                    DRS
                                  </div>
                                )}
                                <div className="min-w-0">
                                  <p className="font-semibold text-stone-900 truncate">{item.title}</p>
                                  <p className="text-[11px] text-stone-500 truncate">
                                    Qty: {item.quantity}
                                    {(() => {
                                      const varSummary = formatVariantSummary(item.variant)
                                      return varSummary ? ` · ${varSummary}` : ''
                                    })()}
                                  </p>
                                </div>
                              </div>
                              <span className="font-bold text-stone-900 flex-shrink-0">
                                {formatPrice(Number(item.total) || 0)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Recent Fulfillment History */}
                      {historyList.length > 0 && (
                        <div className="pt-1 space-y-2">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-purple-600" />
                            <span>Latest Fulfillment Updates</span>
                          </p>
                          <div className="space-y-1.5">
                            {[...historyList].reverse().slice(0, 3).map((h: any) => (
                              <div
                                key={h.id}
                                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-stone-50 rounded-xl px-3 py-2 border border-stone-100"
                              >
                                <div className="flex items-start sm:items-center gap-2 min-w-0">
                                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 flex-shrink-0 mt-1.5 sm:mt-0" />
                                  <span className="font-semibold text-stone-900 capitalize flex-shrink-0">
                                    {String(h.status || '').replace(/_/g, ' ')}
                                  </span>
                                  {h.note && <span className="text-stone-600 truncate">— {h.note}</span>}
                                </div>
                                <span className="text-[11px] text-stone-400 flex-shrink-0 pl-3.5 sm:pl-0">
                                  {new Date(h.createdAt).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Coupon Code & Offers Section */}
          <section className="bg-white rounded-3xl shadow-sm border border-amber-200/60 p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-amber-50 text-amber-900 border border-amber-200 mb-2">
                  <Tag className="w-3 h-3 text-amber-600" />
                  <span>Exclusive Saree Savings</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  Coupon Code &amp; Offers
                </h2>
              </div>

              {couponCode && (
                <div className="flex items-center gap-2.5 px-4 py-2 rounded-full bg-emerald-50 border border-emerald-200 text-xs sm:text-sm">
                  <span className="font-bold text-emerald-800">
                    Active: {couponCode} {discount > 0 ? `(-${formatPrice(discount)})` : ''}
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="text-rose-600 font-semibold hover:underline"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {/* Enter Custom Coupon Form */}
            <form
              onSubmit={(e) => handleApplyCouponCode(couponInput, e)}
              className="flex flex-col sm:flex-row sm:items-end gap-3 mb-6 p-4 rounded-2xl bg-purple-50/60 border border-purple-100"
            >
              <div className="flex-1">
                <label htmlFor="dashboard-coupon" className="block text-xs font-bold uppercase tracking-wider text-purple-900 mb-1.5">
                  Have a Coupon Code?
                </label>
                <input
                  id="dashboard-coupon"
                  name="couponCode"
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  autoCorrect="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  placeholder="Enter coupon code (e.g. SILK20)"
                  className="input-field bg-white font-bold tracking-wider uppercase"
                />
              </div>
              <button
                type="submit"
                disabled={couponLoading}
                className="btn-saree px-6 py-3.5 text-sm font-bold flex-shrink-0"
              >
                {couponLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking...</span>
                  </>
                ) : (
                  <span>Apply Coupon</span>
                )}
              </button>
            </form>

            {couponStatus && (
              <div
                role="status"
                className={`mb-6 p-3.5 rounded-2xl text-xs sm:text-sm font-medium border ${
                  couponStatus.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {couponStatus.text}
              </div>
            )}

            {/* Available Store Coupons */}
            {availableCoupons.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {availableCoupons.map((c) => {
                  const isApplied = couponCode === c.code
                  return (
                    <article
                      key={c.id}
                      className="p-4 rounded-2xl border border-amber-200/80 bg-gradient-to-br from-amber-50/40 via-white to-purple-50/40 flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-900 text-amber-300 text-xs font-extrabold">
                            <Percent className="w-3 h-3" />
                            {c.type === 'percentage' ? `${c.value}% OFF` : `${formatPrice(c.value)} OFF`}
                          </span>
                          {c.minOrder > 0 && (
                            <span className="text-[11px] font-semibold text-stone-500">
                              Min order {formatPrice(c.minOrder)}
                            </span>
                          )}
                        </div>
                        <p className="font-mono font-extrabold text-base text-stone-900 tracking-wider">
                          {c.code}
                        </p>
                        {c.expiresAt && (
                          <p className="text-[11px] text-stone-500 mt-1">
                            Valid till {new Date(c.expiresAt).toLocaleDateString('en-IN')}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                        <button
                          type="button"
                          onClick={() => handleApplyCouponCode(c.code)}
                          className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
                            isApplied
                              ? 'bg-emerald-600 text-white'
                              : 'bg-stone-900 hover:bg-purple-900 text-white'
                          }`}
                        >
                          {isApplied ? 'Applied ✓' : 'Apply to Bag'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopyCoupon(c)}
                          aria-label={`Copy coupon code ${c.code}`}
                          className="p-2 rounded-xl border border-stone-200 bg-white hover:bg-stone-50 text-stone-700"
                        >
                          {copiedId === c.id ? (
                            <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                          ) : (
                            <Copy className="w-4 h-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          {/* Saved & Liked Sarees Wishlist Section */}
          <section
            id="saved-sarees"
            className="bg-white rounded-3xl shadow-sm border border-rose-200/60 p-5 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-rose-50 text-rose-800 border border-rose-200 mb-2">
                  <Heart className="w-3 h-3 text-rose-500 fill-rose-500" aria-hidden="true" />
                  <span>Your Saved Wishlist</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  Saved &amp; Liked Sarees ({wishlistItems.length})
                </h2>
              </div>
              <Link
                href="/sarees"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-purple-800 hover:text-purple-950"
              >
                <span>Explore More Sarees</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {wishlistItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 sm:p-8 text-center">
                <Heart className="w-8 h-8 text-stone-300 mx-auto mb-2" aria-hidden="true" />
                <p className="font-semibold text-stone-800 text-sm sm:text-base">
                  No saved sarees yet.
                </p>
                <p className="text-xs sm:text-sm text-stone-500 mt-1">
                  Tap the heart icon on any saree across the boutique or below to save it here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {wishlistItems.map((saved) => (
                  <article
                    key={saved.slug || saved.productId}
                    className="flex flex-col justify-between gap-3 p-4 rounded-2xl border border-stone-200/80 hover:border-rose-300 bg-stone-50/40 hover:bg-white transition-all shadow-2xs"
                  >
                    <div className="flex items-center gap-3.5">
                      <Link
                        href={`/products/${saved.slug}`}
                        className="w-20 h-24 rounded-xl overflow-hidden bg-white border border-stone-200/70 flex-shrink-0 p-1 flex items-center justify-center"
                      >
                        <img
                          src={getImageUrl(saved.image || '')}
                          alt={saved.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement
                            img.onerror = null
                            img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                          }}
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link href={`/products/${saved.slug}`}>
                          <h3 className="font-serif font-semibold text-sm text-stone-900 hover:text-purple-800 line-clamp-2 leading-snug">
                            {saved.title}
                          </h3>
                        </Link>
                        <p className="text-sm font-extrabold text-stone-900 mt-1">
                          {formatPrice(saved.price)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                      <button
                        type="button"
                        onClick={() =>
                          addItem({
                            productId: saved.productId,
                            title: saved.title,
                            price: saved.price,
                            image: saved.image,
                            variant: saved.variant || undefined,
                            quantity: 1,
                            slug: saved.slug,
                            category: saved.category,
                          })
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-stone-900 hover:bg-purple-900 text-white text-xs font-bold transition-colors"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Add to Bag</span>
                      </button>
                      <ShareSareeButton
                        title={saved.title}
                        slug={saved.slug}
                        price={saved.price}
                        variant="icon"
                      />
                      <button
                        type="button"
                        onClick={() => removeWishlistItem(saved.productId, saved.slug)}
                        aria-label={`Remove ${saved.title} from saved sarees`}
                        className="min-w-[40px] min-h-[40px] p-2 rounded-xl border border-stone-200 bg-white hover:bg-rose-50 text-stone-500 hover:text-rose-600 flex items-center justify-center transition-colors"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {/* Shareable Saree Collection Section inside Customer Dashboard */}
          <section className="bg-white rounded-3xl shadow-sm border border-amber-200/60 p-5 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-purple-50 text-purple-900 border border-purple-200/80 mb-2">
                  <Sparkles className="w-3 h-3 text-amber-600" />
                  <span>Share With Family &amp; Friends</span>
                </div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-stone-900">
                  Saree Showcase
                </h2>
              </div>
              <Link
                href="/sarees"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-purple-800 hover:text-purple-950"
              >
                <span>View Full Boutique</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            {loadingData ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {[1, 2, 3].map((n) => (
                  <div key={n} className="h-32 rounded-2xl bg-stone-100 animate-pulse" />
                ))}
              </div>
            ) : sarees.length === 0 ? (
              <p className="text-sm text-stone-500 py-6 text-center">No sarees found right now.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {sarees.map((saree) => {
                  const imgs = parseJSON<string[]>(saree.images, [])
                  const isLiked = wishlistItems.some(
                    (item) => ((item.slug || '').trim() || item.productId) === ((saree.slug || '').trim() || saree.id)
                  )
                  return (
                    <article
                      key={saree.id}
                      className="flex items-center gap-3.5 p-3.5 rounded-2xl border border-stone-200/80 hover:border-amber-300 bg-stone-50/50 hover:bg-white transition-all shadow-2xs"
                    >
                      <Link
                        href={`/products/${saree.slug}`}
                        className="w-20 h-24 rounded-xl overflow-hidden bg-white border border-stone-200/70 flex-shrink-0 p-1 flex items-center justify-center"
                      >
                        <img
                          src={getImageUrl(imgs[0] || '')}
                          alt={saree.title}
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            const img = e.currentTarget as HTMLImageElement
                            img.onerror = null
                            img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
                          }}
                        />
                      </Link>
                      <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                        <div>
                          <Link href={`/products/${saree.slug}`}>
                            <h3 className="font-serif font-semibold text-sm text-stone-900 hover:text-purple-800 line-clamp-2 leading-snug">
                              {saree.title}
                            </h3>
                          </Link>
                          <p className="text-sm font-extrabold text-stone-900 mt-1">
                            {formatPrice(saree.price)}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <Link
                            href={`/products/${saree.slug}`}
                            className="text-xs font-semibold text-purple-700 hover:underline"
                          >
                            View Saree
                          </Link>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-pressed={isLiked}
                              aria-label={`Save ${saree.title} to wishlist`}
                              onClick={() =>
                                toggleWishlist({
                                  productId: saree.id,
                                  title: saree.title,
                                  slug: saree.slug,
                                  price: saree.price,
                                  mrp: saree.mrp,
                                  image: imgs[0] || '',
                                  subcategory: saree.subcategory,
                                  category: saree.category,
                                })
                              }
                              className={`min-w-[36px] min-h-[36px] p-1.5 rounded-full border transition-colors flex items-center justify-center ${
                                isLiked
                                  ? 'bg-rose-50 border-rose-200 text-rose-600'
                                  : 'bg-white border-stone-200 text-stone-500 hover:text-rose-500 hover:border-rose-200'
                              }`}
                            >
                              <Heart className={`w-3.5 h-3.5 ${isLiked ? 'fill-rose-500 text-rose-500' : ''}`} aria-hidden="true" />
                            </button>
                            <ShareSareeButton
                              title={saree.title}
                              slug={saree.slug}
                              price={saree.price}
                              variant="pill"
                            />
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}
