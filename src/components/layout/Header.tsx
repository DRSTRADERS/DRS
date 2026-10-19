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
  ArrowRight,
  Sparkles,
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
      {/* ─── Top Announcement Bar (Luxury Deep Wine / Gold Gradient) ─── */}
      <div className="bg-gradient-to-r from-[#12031a] via-[#240632] to-[#12031a] text-amber-200 text-[11px] sm:text-xs font-medium tracking-wide border-b border-amber-400/20 relative z-50">
        <div className="max-w-7xl mx-auto px-4 py-1.5 flex items-center justify-between">
          <div className="flex items-center gap-2 truncate">
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 font-bold text-[10px] tracking-wider uppercase border border-amber-400/30">
              <Sparkles className="w-3 h-3 text-amber-300" /> Salem Direct
            </span>
            <span className="truncate text-stone-200">
              Free shipping on orders above ₹999 · Pan-India Express Delivery · UPI & COD Available
            </span>
          </div>
          <a
            href="https://wa.me/916374966736"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:flex items-center gap-1.5 text-amber-300 hover:text-white transition-colors flex-shrink-0 font-semibold"
          >
            <Phone className="w-3 h-3 text-emerald-400" />
            <span>+91 6374966736</span>
          </a>
        </div>
      </div>

      {/* ─── Main Header (Rich Royal Purple / Plum Theme) ─── */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-gradient-to-r from-[#160421]/98 via-[#260738]/98 to-[#160421]/98 backdrop-blur-xl shadow-2xl border-b border-purple-500/20'
            : 'bg-gradient-to-r from-[#1a0528] via-[#2d0942] to-[#1a0528] border-b border-purple-500/20'
        }`}
      >
        {/* Top Row: Logo · Omnibar Search · Actions */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 h-16 sm:h-18">
            
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shadow-lg group-hover:scale-105 transition-all bg-white border-2 border-amber-400/40 p-0.5">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-xl" />
              </div>
              <div>
                <div className="font-serif font-extrabold text-xl sm:text-2xl leading-none text-white tracking-tight group-hover:text-amber-300 transition-colors drop-shadow-sm">
                  DRS TRADERS
                </div>
                <div className="text-[10px] uppercase tracking-[0.2em] text-amber-300/90 font-bold mt-1">
                  Salem, Tamil Nadu
                </div>
              </div>
            </Link>

            {/* Search Bar (Desktop) */}
            <div className="hidden md:flex flex-1 max-w-lg relative">
              <form onSubmit={handleSearchSubmit} className="w-full">
                <div className="relative">
                  <Search className="w-4 h-4 text-purple-300 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search shirts, sarees, pants, cocopeat, coconut oil..."
                    className="w-full pl-11 pr-24 py-2.5 rounded-full bg-white/10 hover:bg-white/15 focus:bg-white border border-white/20 focus:border-amber-400 text-sm text-white focus:text-stone-900 placeholder:text-purple-200/70 focus:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition-all shadow-inner"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-stone-950 text-xs font-bold transition-all shadow-md active:scale-95"
                  >
                    Search
                  </button>
                </div>
              </form>
            </div>

            {/* Action Icons */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 rounded-xl bg-white/10 text-stone-200 hover:text-white hover:bg-white/20 transition-colors border border-white/10"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-all shadow-sm"
              >
                <Package className="w-4 h-4 text-amber-300" />
                <span>Track Order</span>
              </Link>

              {/* Account Dropdown */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-stone-950 text-xs font-extrabold flex items-center justify-center shadow">
                      {(session.user as any)?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline text-xs font-semibold truncate max-w-[80px]">
                      {(session.user as any)?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-300 transition-transform ${isAccountOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-all"
                  >
                    <User className="w-4 h-4 text-amber-300" />
                    <span>Sign In</span>
                  </Link>
                )}

                {/* Account Menu Popup */}
                <AnimatePresence>
                  {isAccountOpen && session && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl border border-stone-200 shadow-2xl p-2 z-50 text-stone-900"
                    >
                      <div className="px-3 py-2.5 border-b border-stone-100">
                        <p className="text-xs font-bold text-stone-900 truncate">
                          {(session.user as any)?.name || 'Valued Customer'}
                        </p>
                        <p className="text-[11px] text-stone-500 truncate">{(session.user as any)?.email}</p>
                        {(session.user as any)?.role === 'admin' && (
                          <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                            Admin
                          </span>
                        )}
                      </div>
                      <div className="py-1">
                        {(session.user as any)?.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-purple-50 text-purple-900 text-xs font-semibold transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-purple-600" />
                            Admin Console
                          </Link>
                        )}
                        <Link
                          href="/track-order"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
                        >
                          <Package className="w-4 h-4" />
                          Track Order
                        </Link>
                      </div>
                      <div className="pt-1 border-t border-stone-100">
                        <button
                          onClick={() => signOut({ callbackUrl: '/' })}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Shopping Bag Button (Vibrant Golden Badge) */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-stone-950 font-bold transition-all shadow-lg hover:shadow-amber-500/30 hover:scale-105 active:scale-95"
                aria-label="Shopping Bag"
              >
                <div className="relative">
                  <ShoppingBag className="w-4.5 h-4.5" />
                  {isClient && itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2.5 w-5 h-5 bg-rose-600 text-white text-[10px] font-extrabold rounded-full flex items-center justify-center shadow-md border-2 border-white"
                    >
                      {itemCount > 9 ? '9+' : itemCount}
                    </motion.span>
                  )}
                </div>
                <span className="text-xs font-extrabold tracking-wide hidden sm:inline">
                  Bag {isClient && itemCount > 0 ? `(${itemCount})` : ''}
                </span>
              </button>

              {/* Mobile Menu Toggle Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Expandable Tray */}
          <AnimatePresence>
            {isSearchOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="md:hidden overflow-hidden pb-3"
              >
                <form onSubmit={handleSearchSubmit} className="relative">
                  <Search className="w-4 h-4 text-purple-300 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search clothes, cocopeat, oils..."
                    className="w-full pl-10 pr-20 py-2.5 bg-white/15 border border-white/25 rounded-full text-white placeholder:text-purple-200/70 focus:bg-white focus:text-stone-900 focus:outline-none focus:ring-2 focus:ring-amber-400 text-xs font-medium"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1 rounded-full bg-amber-400 text-stone-950 text-xs font-bold"
                  >
                    Go
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── Navigation Bar: Home · Clothes · Coconut Products · About Us ─── */}
        <nav className="hidden md:block bg-[#110217]/95 border-t border-purple-500/20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-11">
              
              <div className="flex items-center gap-1 lg:gap-2">
                
                {/* 1. HOME LINK */}
                <Link
                  href="/"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-stone-200 hover:text-amber-300 hover:bg-white/10 transition-colors tracking-wide uppercase"
                >
                  Home
                </Link>

                {/* 2. CLOTHES DROPDOWN (No shirt icon) */}
                <div
                  ref={clothesRef}
                  className="relative"
                  onMouseEnter={() => setClothesOpen(true)}
                  onMouseLeave={() => setClothesOpen(false)}
                >
                  <Link
                    href="/clothes"
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-colors tracking-wide uppercase ${
                      clothesOpen ? 'bg-amber-400 text-stone-950' : 'text-stone-200 hover:text-amber-300 hover:bg-white/10'
                    }`}
                  >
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
                        className="absolute left-0 top-full pt-1 w-64 z-50"
                      >
                        <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl p-2.5 text-stone-900">
                          <div className="px-3 py-2 border-b border-stone-100 mb-1 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                              Clothes Collection
                            </span>
                            <Link href="/clothes" className="text-xs font-bold text-stone-500 hover:text-purple-900 flex items-center gap-1">
                              <span>All</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                          {CLOTHES_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/clothes?subcategory=${sub.slug}`}
                              onClick={() => setClothesOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-purple-50 text-stone-800 hover:text-purple-900 transition-colors"
                            >
                              <span className="text-base">{sub.icon}</span>
                              <div>
                                <p className="text-xs font-bold">{sub.name}</p>
                                <p className="text-[11px] text-stone-400 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 3. COCONUT PRODUCTS DROPDOWN */}
                <div
                  ref={coconutRef}
                  className="relative"
                  onMouseEnter={() => setCoconutOpen(true)}
                  onMouseLeave={() => setCoconutOpen(false)}
                >
                  <Link
                    href="/coconut-products"
                    className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-bold transition-colors tracking-wide uppercase ${
                      coconutOpen ? 'bg-emerald-400 text-stone-950' : 'text-stone-200 hover:text-emerald-300 hover:bg-white/10'
                    }`}
                  >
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
                        className="absolute left-0 top-full pt-1 w-72 z-50"
                      >
                        <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl p-2.5 text-stone-900">
                          <div className="px-3 py-2 border-b border-stone-100 mb-1 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                              Natural Farm Products
                            </span>
                            <Link href="/coconut-products" className="text-xs font-bold text-stone-500 hover:text-emerald-900 flex items-center gap-1">
                              <span>All</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                          {COCONUT_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/coconut-products?subcategory=${sub.slug}`}
                              onClick={() => setCoconutOpen(false)}
                              className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-emerald-50 text-stone-800 hover:text-emerald-900 transition-colors"
                            >
                              <span className="text-base">{sub.icon}</span>
                              <div>
                                <p className="text-xs font-bold">{sub.name}</p>
                                <p className="text-[11px] text-stone-400 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* 4. ABOUT US LINK */}
                <Link
                  href="/about"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold text-stone-200 hover:text-amber-300 hover:bg-white/10 transition-colors tracking-wide uppercase"
                >
                  About Us
                </Link>

              </div>

              {/* Right side: WhatsApp & Contact */}
              <div className="flex items-center gap-3">
                <a
                  href="https://wa.me/916374966736"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 hover:bg-emerald-500/30 transition-colors"
                >
                  <Phone className="w-3 h-3 text-emerald-400" />
                  <span>WhatsApp Help</span>
                </a>
              </div>

            </div>
          </div>
        </nav>

        {/* ─── Mobile Drawer (Full Navigation) ─── */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 md:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
              />

              {/* Slide Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 md:hidden overflow-y-auto shadow-2xl flex flex-col justify-between"
              >
                <div>
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#1a0528] to-[#2d0942] text-white">
                    <div className="flex items-center gap-2.5">
                      <img src="/logo.jpg" alt="DRS TRADERS" className="w-8 h-8 rounded-lg bg-white p-0.5" />
                      <div>
                        <span className="font-serif font-bold text-base">DRS TRADERS</span>
                        <p className="text-[9px] uppercase tracking-wider text-amber-300">Salem, Tamil Nadu</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white"
                      aria-label="Close menu"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="px-5 py-4 space-y-4">
                    {/* Home Link */}
                    <Link
                      href="/"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-stone-900 font-bold text-sm hover:bg-stone-50 transition-colors"
                    >
                      🏠 Home
                    </Link>

                    {/* Clothes Section */}
                    <div className="rounded-2xl bg-purple-50/70 p-3.5 border border-purple-100">
                      <Link
                        href="/clothes"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-between font-bold text-sm text-purple-950 mb-2.5"
                      >
                        <span>Clothes</span>
                        <span className="text-xs text-purple-700 font-semibold">View All →</span>
                      </Link>
                      <div className="grid grid-cols-2 gap-1.5">
                        {CLOTHES_SUBCATEGORIES.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/clothes?subcategory=${sub.slug}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2 p-2 rounded-xl bg-white text-stone-800 text-xs font-semibold shadow-2xs border border-purple-100 hover:bg-purple-100 transition-colors"
                          >
                            <span>{sub.icon}</span>
                            <span>{sub.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Coconut Products Section */}
                    <div className="rounded-2xl bg-emerald-50/70 p-3.5 border border-emerald-100">
                      <Link
                        href="/coconut-products"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center justify-between font-bold text-sm text-emerald-950 mb-2.5"
                      >
                        <span>Coconut Products</span>
                        <span className="text-xs text-emerald-700 font-semibold">View All →</span>
                      </Link>
                      <div className="grid grid-cols-1 gap-1.5">
                        {COCONUT_SUBCATEGORIES.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/coconut-products?subcategory=${sub.slug}`}
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2 p-2 rounded-xl bg-white text-stone-800 text-xs font-semibold shadow-2xs border border-emerald-100 hover:bg-emerald-100 transition-colors"
                          >
                            <span>{sub.icon}</span>
                            <span>{sub.name}</span>
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* About Us Link */}
                    <Link
                      href="/about"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block px-3 py-2 rounded-xl text-stone-900 font-bold text-sm hover:bg-stone-50 transition-colors"
                    >
                      📖 About Us
                    </Link>

                    {/* Track Order */}
                    <Link
                      href="/track-order"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 text-sm font-medium hover:bg-stone-50 transition-colors"
                    >
                      <Package className="w-4 h-4 text-purple-600" />
                      <span>Track Order</span>
                    </Link>

                    {/* Auth */}
                    {session ? (
                      <>
                        {(session.user as any)?.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-purple-100 text-purple-900 text-xs font-bold"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            <span>Admin Management Console</span>
                          </Link>
                        )}
                        <button
                          onClick={() => { setIsMobileMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                          className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 text-sm font-semibold hover:bg-rose-50 rounded-xl transition-colors text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-800 text-sm font-bold hover:bg-stone-50 transition-colors"
                      >
                        <User className="w-4 h-4 text-stone-500" />
                        <span>Sign In / Register</span>
                      </Link>
                    )}
                  </div>
                </div>

                {/* Mobile WhatsApp CTA */}
                <div className="p-4 border-t border-stone-100">
                  <a
                    href="https://wa.me/916374966736"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs shadow-md"
                  >
                    <Phone className="w-4 h-4" />
                    <span>WhatsApp: +91 6374966736</span>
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
