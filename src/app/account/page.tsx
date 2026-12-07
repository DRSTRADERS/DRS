'use client'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ShareSareeButton from '@/components/ui/ShareSareeButton'
import { useCartStore } from '@/store/cart'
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
} from 'lucide-react'
import Link from 'next/link'
import { formatPrice, parseJSON, getImageUrl } from '@/lib/utils'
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
  const { getSubtotal, couponCode, discount, applyCoupon, removeCoupon } = useCartStore()
  const [sarees, setSarees] = useState<Product[]>([])
  const [orders, setOrders] = useState<any[]>([])
  const [availableCoupons, setAvailableCoupons] = useState<PublicCoupon[]>([])
  const [couponInput, setCouponInput] = useState('')
  const [couponStatus, setCouponStatus] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const [couponLoading, setCouponLoading] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [loadingData, setLoadingData] = useState(true)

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
          fetch('/api/products?limit=12'),
          fetch('/api/orders?limit=5'),
          fetch('/api/coupons'),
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
    return () => {
      cancelled = true
    }
  }, [status])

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
            <div className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Link
                href="/track-order"
                className="flex items-start gap-4 p-5 rounded-2xl border border-stone-200/80 hover:border-amber-300 hover:shadow-md transition-all group bg-white"
              >
                <div className="p-3 bg-purple-50 text-purple-700 rounded-xl group-hover:scale-110 transition-transform">
                  <Package className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 mb-0.5">My Orders ({orders.length})</h2>
                  <p className="text-xs sm:text-sm text-stone-500">Track delivery status or check order history</p>
                </div>
              </Link>

              <Link
                href="/sarees"
                className="flex items-start gap-4 p-5 rounded-2xl border border-stone-200/80 hover:border-amber-300 hover:shadow-md transition-all group bg-white"
              >
                <div className="p-3 bg-amber-50 text-amber-700 rounded-xl group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="font-bold text-stone-900 mb-0.5">Browse Saree Boutique</h2>
                  <p className="text-xs sm:text-sm text-stone-500">Kanchipuram, Banarasi, Kubera Pattu &amp; Linen Cotton</p>
                </div>
              </Link>
            </div>
          </div>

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
                            ;(e.currentTarget as HTMLImageElement).src =
                              'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&q=80'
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
                          <ShareSareeButton
                            title={saree.title}
                            slug={saree.slug}
                            price={saree.price}
                            variant="pill"
                          />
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
