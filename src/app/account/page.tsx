'use client'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import ShareSareeButton from '@/components/ui/ShareSareeButton'
import { LogOut, Package, User, Sparkles, ArrowRight, ShoppingBag } from 'lucide-react'
import Link from 'next/link'
import { formatPrice, parseJSON, getImageUrl } from '@/lib/utils'
import { Product } from '@/types'

export default function AccountPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [sarees, setSarees] = useState<Product[]>([])
  const [orders, setOrders] = useState<any[]>([])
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
        const [prodRes, ordRes] = await Promise.all([
          fetch('/api/products?limit=12'),
          fetch('/api/orders?limit=5'),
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
