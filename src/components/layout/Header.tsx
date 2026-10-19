'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ShoppingBag,
  Search,
  Menu,
  X,
  Package,
  Phone,
  User,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Shirt,
  Palmtree,
  ArrowRight,
} from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartDrawer from '@/components/cart/CartDrawer'
import { useSession, signOut } from 'next-auth/react'
import { CLOTHES_SUBCATEGORIES, COCONUT_SUBCATEGORIES } from '@/lib/constants'

export default function Header() {
  const router = useRouter()
  const { data: session } = useSession()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [clothesOpen, setClothesOpen] = useState(false)
  const [coconutOpen, setCoconutOpen] = useState(false)

  const accountRef = useRef<HTMLDivElement>(null)
  const clothesRef = useRef<HTMLDivElement>(null)
  const coconutRef = useRef<HTMLDivElement>(null)

  const { getItemCount, openCart } = useCartStore()
  const itemCount = getItemCount()

  useEffect(() => {
    setIsClient(true)
    const handleScroll = () => setIsScrolled(window.scrollY > 10)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) setIsAccountOpen(false)
      if (clothesRef.current && !clothesRef.current.contains(e.target as Node)) setClothesOpen(false)
      if (coconutRef.current && !coconutRef.current.contains(e.target as Node)) setCoconutOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [isMobileMenuOpen])

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    setIsSearchOpen(false)
    const lower = query.toLowerCase()
    if (['coco', 'peat', 'oil', 'scrub', 'brick', 'coconut'].some(k => lower.includes(k))) {
      router.push(`/coconut-products?search=${encodeURIComponent(query)}`)
    } else {
      router.push(`/clothes?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <>
      {/* ─── Announcement Bar ─── */}
      <div className="bg-stone-950 text-stone-300 text-[11px] sm:text-xs font-medium tracking-wide">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
            <span className="truncate">Free shipping on orders above ₹999 · Pan-India Delivery</span>
          </div>
          <a
            href="https://wa.me/916374966736"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-stone-300 hover:text-white transition-colors flex-shrink-0"
          >
            <Phone className="w-3 h-3 text-emerald-400" />
            <span>+91 6374966736</span>
          </a>
        </div>
      </div>

      {/* ─── Main Header ─── */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-lg border-b border-stone-100'
            : 'bg-white border-b border-stone-100'
        }`}
      >
        {/* Top Row: Logo · Search · Actions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
              <div className="w-9 h-9 rounded-xl overflow-hidden shadow-sm group-hover:shadow-md transition-shadow bg-white border border-stone-200 p-0.5">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div>
                <div className="font-serif font-bold text-lg sm:text-xl leading-none text-stone-900 tracking-tight group-hover:text-brand-800 transition-colors">
                  DRS TRADERS
                </div>
                <div className="text-[9px] uppercase tracking-[0.18em] text-stone-500 font-semibold mt-0.5">
                  Salem, Tamil Nadu
                </div>
              </div>
            </Link>

            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex flex-1 max-w-lg relative">
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className="relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search shirts, sarees, cocopeat, coconut oil..."
                    className="w-full pl-10 pr-20 py-2.5 rounded-full bg-stone-50 border border-stone-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-sm text-stone-800 placeholder:text-stone-400 transition-all"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-stone-900 hover:bg-stone-800 text-white text-xs font-semibold transition-colors"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Action Icons */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Mobile Search */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 rounded-full hover:bg-stone-100 text-stone-600 transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden lg:flex items-center gap-1.5 px-3 py-2 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-50 text-xs font-medium transition-colors"
              >
                <Package className="w-4 h-4" />
                <span>Track Order</span>
              </Link>

              {/* Account */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-1.5 p-2 rounded-full hover:bg-stone-50 text-stone-600 transition-colors"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-600 to-amber-500 text-white text-[11px] font-bold flex items-center justify-center">
                      {(session.user as any)?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-400 transition-transform ${isAccountOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:flex items-center gap-1.5 p-2 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-50 transition-colors"
                  >
                    <User className="w-5 h-5" />
                  </Link>
                )}

                {/* Account Dropdown */}
                <AnimatePresence>
                  {isAccountOpen && session && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-stone-200 shadow-xl p-1.5 z-50"
                    >
                      <div className="px-3 py-2.5 border-b border-stone-100">
                        <p className="text-sm font-semibold text-stone-900 truncate">
                          {(session.user as any)?.name || 'Valued Customer'}
                        </p>
                        <p className="text-xs text-stone-500 truncate">{(session.user as any)?.email}</p>
                        {(session.user as any)?.role === 'admin' && (
                          <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </div>
                      <div className="py-1">
                        {(session.user as any)?.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-brand-50 text-stone-700 text-sm transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-brand-600" />
                            Admin Panel
                          </Link>
                        )}
                        <Link
                          href="/track-order"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-50 text-stone-700 text-sm transition-colors"
                        >
                          <Package className="w-4 h-4" />
                          Track Order
                        </Link>
                      </div>
                      <div className="pt-1 border-t border-stone-100">
                        <button
                          onClick={() => signOut({ callbackUrl: '/' })}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 text-sm transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-1.5 p-2 sm:px-3.5 sm:py-2 rounded-full bg-stone-900 hover:bg-stone-800 text-white transition-all"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
                {isClient && itemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-brand-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md"
                  >
                    {itemCount > 9 ? '9+' : itemCount}
                  </motion.span>
                )}
                <span className="hidden sm:inline text-xs font-semibold">Bag</span>
              </button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-full hover:bg-stone-100 text-stone-700 transition-colors"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Tray */}
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="md:hidden overflow-hidden"
              >
                <form onSubmit={handleSearchSubmit} className="pb-3 relative">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search products..."
                    className="w-full pl-9 pr-16 py-2.5 bg-stone-50 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500/20 text-sm"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-full bg-stone-900 text-white text-xs font-semibold"
                  >
                    Go
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── Desktop Category Navigation ─── */}
        <nav className="hidden md:block border-t border-stone-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-10">
              <div className="flex items-center gap-1">
                {/* Clothes Dropdown */}
                <div
                  ref={clothesRef}
                  className="relative"
                  onMouseEnter={() => setClothesOpen(true)}
                  onMouseLeave={() => setClothesOpen(false)}
                >
                  <Link
                    href="/clothes"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      clothesOpen ? 'bg-brand-50 text-brand-800' : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    <Shirt className="w-4 h-4" />
                    <span>Clothes</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${clothesOpen ? 'rotate-180' : ''}`} />
                  </Link>

                  <AnimatePresence>
                    {clothesOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full pt-1 w-60 z-50"
                      >
                        <div className="bg-white rounded-xl border border-stone-200 shadow-xl p-2">
                          <div className="px-3 py-1.5 border-b border-stone-100 mb-1">
                            <Link href="/clothes" className="text-xs font-semibold text-stone-500 hover:text-brand-700 flex items-center justify-between">
                              <span>All Clothes</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                          {CLOTHES_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/clothes?subcategory=${sub.slug}`}
                              onClick={() => setClothesOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-brand-50 text-stone-700 hover:text-brand-800 transition-colors"
                            >
                              <span className="text-lg">{sub.icon}</span>
                              <div>
                                <p className="text-sm font-medium">{sub.name}</p>
                                <p className="text-[11px] text-stone-400 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Coconut Products Dropdown */}
                <div
                  ref={coconutRef}
                  className="relative"
                  onMouseEnter={() => setCoconutOpen(true)}
                  onMouseLeave={() => setCoconutOpen(false)}
                >
                  <Link
                    href="/coconut-products"
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      coconutOpen ? 'bg-emerald-50 text-emerald-800' : 'text-stone-700 hover:text-stone-900 hover:bg-stone-50'
                    }`}
                  >
                    <Palmtree className="w-4 h-4" />
                    <span>Coconut Products</span>
                    <ChevronDown className={`w-3.5 h-3.5 transition-transform ${coconutOpen ? 'rotate-180' : ''}`} />
                  </Link>

                  <AnimatePresence>
                    {coconutOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.15 }}
                        className="absolute left-0 top-full pt-1 w-64 z-50"
                      >
                        <div className="bg-white rounded-xl border border-stone-200 shadow-xl p-2">
                          <div className="px-3 py-1.5 border-b border-stone-100 mb-1">
                            <Link href="/coconut-products" className="text-xs font-semibold text-stone-500 hover:text-emerald-700 flex items-center justify-between">
                              <span>All Coconut Products</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                          {COCONUT_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/coconut-products?subcategory=${sub.slug}`}
                              onClick={() => setCoconutOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-emerald-50 text-stone-700 hover:text-emerald-800 transition-colors"
                            >
                              <span className="text-lg">{sub.icon}</span>
                              <div>
                                <p className="text-sm font-medium">{sub.name}</p>
                                <p className="text-[11px] text-stone-400 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Right side: WhatsApp */}
              <a
                href="https://wa.me/916374966736"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-700 hover:bg-emerald-50 transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>WhatsApp Help</span>
              </a>
            </div>
          </div>
        </nav>

        {/* ─── Mobile Navigation Drawer ─── */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/30 z-40 md:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
              />

              {/* Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 md:hidden overflow-y-auto shadow-2xl"
              >
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-5 py-4 border-b border-stone-100">
                  <span className="font-serif font-bold text-lg text-stone-900">Menu</span>
                  <button
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 rounded-full hover:bg-stone-100 text-stone-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="px-5 py-4 space-y-5">
                  {/* Clothes */}
                  <div>
                    <Link
                      href="/clothes"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between text-sm font-semibold text-stone-900 mb-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <Shirt className="w-4 h-4 text-brand-600" /> Clothes
                      </span>
                      <span className="text-xs text-brand-600">View All →</span>
                    </Link>
                    <div className="grid grid-cols-2 gap-2">
                      {CLOTHES_SUBCATEGORIES.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/clothes?subcategory=${sub.slug}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-stone-50 text-stone-700 text-xs font-medium hover:bg-brand-50 hover:text-brand-800 transition-colors"
                        >
                          <span>{sub.icon}</span>
                          <span>{sub.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Coconut Products */}
                  <div>
                    <Link
                      href="/coconut-products"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-between text-sm font-semibold text-stone-900 mb-2.5"
                    >
                      <span className="flex items-center gap-2">
                        <Palmtree className="w-4 h-4 text-emerald-600" /> Coconut Products
                      </span>
                      <span className="text-xs text-emerald-600">View All →</span>
                    </Link>
                    <div className="grid grid-cols-1 gap-2">
                      {COCONUT_SUBCATEGORIES.map((sub) => (
                        <Link
                          key={sub.id}
                          href={`/coconut-products?subcategory=${sub.slug}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-stone-50 text-stone-700 text-xs font-medium hover:bg-emerald-50 hover:text-emerald-800 transition-colors"
                        >
                          <span>{sub.icon}</span>
                          <span>{sub.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>

                  {/* Divider */}
                  <hr className="border-stone-100" />

                  {/* Links */}
                  <div className="space-y-1">
                    <Link
                      href="/track-order"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors"
                    >
                      <Package className="w-4 h-4 text-stone-500" />
                      Track Order
                    </Link>

                    {session ? (
                      <>
                        {(session.user as any)?.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-brand-50 text-brand-800 text-sm font-semibold"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            Admin Panel
                          </Link>
                        )}
                        <button
                          onClick={() => { setIsMobileMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-rose-600 text-sm font-medium hover:bg-rose-50 transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-stone-500" />
                        Sign In / Register
                      </Link>
                    )}
                  </div>

                  {/* WhatsApp CTA */}
                  <a
                    href="https://wa.me/916374966736"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white text-sm font-semibold shadow-md"
                  >
                    <Phone className="w-4 h-4" />
                    WhatsApp: +91 6374966736
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </header>

      <CartDrawer />
    </>
  )
}
