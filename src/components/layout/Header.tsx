'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter, usePathname } from 'next/navigation'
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
  Heart,
} from 'lucide-react'
import { useCartStore } from '@/store/cart'
import { useWishlistStore } from '@/store/wishlist'
import CartDrawer from '@/components/cart/CartDrawer'
import { useSession, signOut } from 'next-auth/react'
import { SAREE_COLLECTIONS } from '@/lib/constants'

export default function Header() {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session } = useSession()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const [clothesOpen, setClothesOpen] = useState(false)

  const accountRef = useRef<HTMLDivElement>(null)
  const clothesRef = useRef<HTMLDivElement>(null)

  const { getItemCount, openCart } = useCartStore()
  const wishlistCount = useWishlistStore((s) => s.items.length)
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
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Lock body scroll when mobile menu is open without colliding with CartDrawer lock
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.dataset.scrollLockHeader = '1'
      document.body.style.overflow = 'hidden'
    } else {
      delete document.body.dataset.scrollLockHeader
      if (!document.body.dataset.scrollLockCart) {
        document.body.style.overflow = ''
      }
    }
    return () => {
      delete document.body.dataset.scrollLockHeader
      if (!document.body.dataset.scrollLockCart) {
        document.body.style.overflow = ''
      }
    }
  }, [isMobileMenuOpen])

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    setIsSearchOpen(false)
    router.push(`/sarees?search=${encodeURIComponent(query)}`)
  }

  return (
    <>
      {/* ─── Main Header (Royal Silk Wine & Champagne Gold Editorial Header) ─── */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-gradient-to-r from-[#240418]/95 via-[#4A0D28]/95 to-[#2B061D]/95 backdrop-blur-xl shadow-[0_8px_30px_rgba(24,4,18,0.38)] border-b border-amber-400/35'
            : 'bg-gradient-to-r from-[#240418] via-[#4A0D28] to-[#2B061D] border-b border-amber-400/30 shadow-[0_4px_20px_rgba(24,4,18,0.22)]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-1.5 sm:gap-4 h-16 sm:h-20">
            
            {/* 1. LEFT: Brand Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group min-w-0 flex-shrink">
              <div className="w-8 h-8 xs:w-9 xs:h-9 sm:w-10 sm:h-10 rounded-xl overflow-hidden bg-white ring-2 ring-amber-400/60 shadow-[0_0_12px_rgba(251,191,36,0.25)] p-0.5 flex-shrink-0 transition-transform duration-300 group-hover:scale-105">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-lg" />
              </div>
              <div className="flex flex-col min-w-0">
                <div className="font-serif font-bold text-[13px] xs:text-[15px] sm:text-xl leading-none text-amber-200 tracking-tight group-hover:text-amber-100 transition-colors whitespace-nowrap">
                  DRS TRADERS
                </div>
                <div className="text-[7px] xs:text-[7.5px] sm:text-[9px] uppercase tracking-[0.16em] sm:tracking-[0.26em] text-amber-300/85 font-semibold mt-1 font-sans block whitespace-nowrap">
                  Salem · Tamil Nadu
                </div>
              </div>
            </Link>

            {/* 2. CENTRE: Clean Modern Navigation */}
            <nav aria-label="Primary" className="hidden lg:flex items-center gap-1 flex-shrink-0">
              <Link
                href="/"
                aria-current={pathname === '/' ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 px-3.5 xl:px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
                  pathname === '/'
                    ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-[#240418] font-bold shadow-[0_2px_12px_rgba(251,191,36,0.3)]'
                    : 'text-amber-50/90 hover:text-amber-200 hover:bg-white/10'
                }`}
              >
                Home
              </Link>

              {/* Sarees Collection Dropdown */}
              <div
                ref={clothesRef}
                className="relative shrink-0"
                onMouseEnter={() => setClothesOpen(true)}
                onMouseLeave={() => setClothesOpen(false)}
              >
                <Link
                  href="/sarees"
                  aria-current={pathname?.startsWith('/sarees') ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 flex items-center gap-1.5 px-3.5 xl:px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
                    clothesOpen || pathname?.startsWith('/sarees')
                      ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-[#240418] font-bold shadow-[0_2px_12px_rgba(251,191,36,0.3)]'
                      : 'text-amber-50/90 hover:text-amber-200 hover:bg-white/10'
                  }`}
                >
                  <span>Sarees</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${clothesOpen || pathname?.startsWith('/sarees') ? 'rotate-180 text-[#240418]' : 'text-amber-200/80'}`} />
                </Link>

                <AnimatePresence>
                  {clothesOpen && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-80 z-50">
                      <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.15 }}
                      >
                        <div className="bg-[#12031a]/[0.98] backdrop-blur-2xl rounded-2xl border border-amber-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-3 text-stone-100">
                          <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                              Curated Saree Weaves
                            </span>
                            <Link href="/sarees" className="text-xs font-bold text-stone-300 hover:text-amber-300 flex items-center gap-1 transition-colors">
                              <span>View All</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                          {SAREE_COLLECTIONS.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/sarees?collection=${sub.slug}`}
                              onClick={() => setClothesOpen(false)}
                              className="block px-3 py-2 rounded-xl hover:bg-white/10 text-stone-200 hover:text-amber-300 transition-colors border border-transparent hover:border-amber-400/20"
                            >
                              <p className="text-xs font-bold tracking-wide">{sub.name}</p>
                              <p className="text-[11px] text-stone-400 leading-tight mt-0.5">{sub.desc}</p>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </div>

              {/* Signature Bestsellers Link */}
              <Link
                href="/sarees?filter=bestsellers"
                className="whitespace-nowrap shrink-0 px-3.5 xl:px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] text-amber-50/90 hover:text-amber-200 hover:bg-white/10 transition-all duration-200"
              >
                Bestsellers
              </Link>

              {/* About Us Link */}
              <Link
                href="/about"
                aria-current={pathname === '/about' ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 px-3.5 xl:px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-[0.12em] transition-all duration-200 ${
                  pathname === '/about'
                    ? 'bg-gradient-to-r from-amber-400 to-amber-300 text-[#240418] font-bold shadow-[0_2px_12px_rgba(251,191,36,0.3)]'
                    : 'text-amber-50/90 hover:text-amber-200 hover:bg-white/10'
                }`}
              >
                About Us
              </Link>
            </nav>

            {/* 3. RIGHT: Search · Wishlist · Track · Account · Bag */}
            <div className="flex items-center gap-1 xs:gap-1.5 sm:gap-2 flex-shrink-0">
              
              {/* Clean Pill Search Bar (Desktop) */}
              <form onSubmit={handleSearchSubmit} className="hidden md:flex relative items-center group">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sarees..."
                  className="w-28 lg:w-36 xl:w-48 focus:w-52 xl:focus:w-60 pl-8 pr-3 py-1.5 rounded-full bg-[#1B030F]/70 hover:bg-[#1B030F]/90 focus:bg-white border border-amber-300/30 focus:border-amber-300 text-xs text-amber-50 focus:text-stone-900 placeholder:text-amber-100/75 focus:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-300/30 transition-all duration-300"
                />
                <Search className="w-3.5 h-3.5 text-amber-200 group-focus-within:text-[#3D0814] absolute left-3 pointer-events-none transition-colors" />
              </form>

              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 hover:text-amber-200 transition-colors border border-amber-300/25"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Saved Wishlist Shortcut */}
              <Link
                href="/account#saved-sarees"
                className="relative hidden sm:flex items-center justify-center min-w-[38px] min-h-[38px] p-2 rounded-full text-amber-100 hover:text-rose-200 bg-white/10 hover:bg-white/20 border border-amber-300/25 transition-colors"
                aria-label="Saved Sarees"
                title="Saved Sarees"
              >
                <Heart className={`w-4 h-4 ${isClient && wishlistCount > 0 ? 'fill-rose-400 text-rose-400' : ''}`} aria-hidden="true" />
                {isClient && wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </Link>

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-amber-100 hover:text-amber-200 bg-white/10 hover:bg-white/20 border border-amber-300/25 text-xs font-semibold transition-all whitespace-nowrap shrink-0"
              >
                <Package className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>Track</span>
              </Link>

              {/* Account Dropdown */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-1 sm:gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/30 text-amber-100 transition-all"
                    title="Account"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-300 to-amber-500 text-[#240418] text-[11px] font-extrabold flex items-center justify-center shadow-xs">
                      {(session.user as any)?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-amber-200 transition-transform hidden sm:block ${isAccountOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1 sm:gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full text-amber-100 hover:text-amber-200 bg-white/10 hover:bg-white/20 border border-amber-300/25 text-xs font-semibold transition-all whitespace-nowrap shrink-0"
                    title="Sign In"
                  >
                    <User className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-300 shrink-0" />
                    <span className="hidden sm:inline">Sign In</span>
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
                        {((session.user as any)?.role === 'admin' || (session.user as any)?.role === 'worker') && (
                          <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                            {(session.user as any)?.role === 'worker' ? 'Staff' : 'Admin'}
                          </span>
                        )}
                      </div>
                      <div className="py-1">
                        {((session.user as any)?.role === 'admin' || (session.user as any)?.role === 'worker') && (
                          <Link
                            href="/admin"
                            onClick={() => setIsAccountOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-purple-50 text-purple-900 text-xs font-semibold transition-colors"
                          >
                            <ShieldCheck className="w-4 h-4 text-purple-600" />
                            {(session.user as any)?.role === 'worker' ? 'Staff Console' : 'Admin Console'}
                          </Link>
                        )}
                        <Link
                          href="/account#saved-sarees"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl hover:bg-rose-50 text-stone-700 text-xs font-medium transition-colors"
                        >
                          <span className="flex items-center gap-2.5">
                            <Heart className="w-4 h-4 text-rose-500" aria-hidden="true" />
                            <span>Saved Sarees</span>
                          </span>
                          {isClient && wishlistCount > 0 && (
                            <span className="px-1.5 py-0.5 rounded-full bg-rose-100 text-rose-700 text-[10px] font-bold">
                              {wishlistCount}
                            </span>
                          )}
                        </Link>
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

              {/* Shopping Bag Button */}
              <button
                onClick={openCart}
                className="relative flex items-center justify-center gap-1.5 min-w-[36px] px-2.5 py-1.5 sm:min-w-[40px] sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#240418] font-bold transition-all shadow-[0_2px_14px_rgba(251,191,36,0.32)] active:scale-95 flex-shrink-0"
                aria-label="Shopping Bag"
              >
                <ShoppingBag className="w-4 h-4 text-[#3D0814] flex-shrink-0" />
                {isClient && itemCount > 0 && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="min-w-[17px] h-[17px] px-1 bg-[#3D0814] text-amber-200 text-[10px] font-extrabold rounded-full inline-flex items-center justify-center shadow-xs"
                  >
                    {itemCount > 9 ? '9+' : itemCount}
                  </motion.span>
                )}
                <span className="text-xs font-bold tracking-wide hidden sm:inline whitespace-nowrap">
                  Bag {isClient && itemCount > 0 ? `(${itemCount})` : ''}
                </span>
              </button>

              {/* Mobile Hamburger Trigger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden min-w-[36px] min-h-[36px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center p-1.5 sm:p-2 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 transition-colors border border-amber-300/25 active:scale-95 flex-shrink-0"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5 text-amber-200" /> : <Menu className="w-5 h-5" />}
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
                  <Search className="w-4 h-4 text-[#3D0814] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search silk, Banarasi, cotton sarees..."
                    className="w-full pl-10 pr-20 py-2.5 bg-white/95 border border-amber-300/40 rounded-full text-stone-900 placeholder:text-stone-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/40 text-base sm:text-sm font-medium"
                  />
                  <button
                    type="submit"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-[#240418] text-xs font-bold"
                  >
                    Go
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ─── Mobile & Tablet Quick Navigation Bar (Fixed h-11 so sticky filter aligns cleanly) ─── */}
        <nav aria-label="Quick navigation" className="lg:hidden h-11 flex items-center border-t border-amber-400/20 bg-[#1D0313]/95 px-3">
          <div className="flex items-center justify-start gap-2 overflow-x-auto no-scrollbar scroll-smooth w-full" style={{ scrollbarWidth: 'none' }}>
            <Link
              href="/"
              aria-current={pathname === '/' ? 'page' : undefined}
              className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                pathname === '/'
                  ? 'bg-amber-400 text-[#240418] border-amber-300 font-bold'
                  : 'bg-white/10 text-amber-100 border-amber-300/20 hover:bg-white/20'
              }`}
            >
              Home
            </Link>
            <Link
              href="/sarees"
              className={`flex-shrink-0 px-3 py-1 rounded-full text-[11px] font-semibold uppercase tracking-wider border transition-colors ${
                pathname?.startsWith('/sarees')
                  ? 'bg-amber-400 text-[#240418] border-amber-300 font-bold'
                  : 'bg-white/10 text-amber-100 border-amber-300/20 hover:bg-white/20'
              }`}
            >
              All Sarees
            </Link>
            <Link
              href="/track-order"
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 text-[11px] font-semibold border border-amber-300/20 flex items-center gap-1"
            >
              <Package className="w-3 h-3 text-amber-300" />
              <span>Track</span>
            </Link>
            <a
              href="https://wa.me/916374966736"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] font-semibold flex items-center gap-1 shadow-xs"
            >
              <Phone className="w-3 h-3" />
              <span>WhatsApp</span>
            </a>
          </div>
        </nav>
      </header>

      {/* ─── Mobile Drawer Rendered Outside Sticky Header Stacking Context ─── */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/65 backdrop-blur-xs z-[60] lg:hidden"
              onClick={() => setIsMobileMenuOpen(false)}
            />

            {/* Slide Drawer */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-[70] lg:hidden overflow-y-auto shadow-2xl flex flex-col justify-between"
            >
              <div>
                {/* Drawer Header */}
                <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#240418] via-[#4A0D28] to-[#2B061D] border-b border-amber-400/30 text-white">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-lg bg-white p-0.5 border border-amber-400/50 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <img src="/logo.jpg" alt="DRS TRADERS" width={32} height={32} loading="eager" className="w-8 h-8 object-contain rounded-md block" />
                    </div>
                      <div>
                        <span className="font-serif font-black text-base text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500">DRS TRADERS</span>
                        <p className="text-[9px] uppercase tracking-wider text-amber-300 font-bold">Salem, Tamil Nadu</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-amber-300 border border-white/15"
                      aria-label="Close menu"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="px-5 py-5 space-y-4">
                    {/* Centered Modern Buttons for Mobile */}
                    <div className="flex flex-col gap-2.5">
                      {/* Home */}
                      <Link
                        href="/"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full text-center py-2.5 px-4 rounded-full bg-stone-100 hover:bg-amber-400 hover:text-stone-950 font-bold text-xs uppercase tracking-wider text-stone-900 transition-colors shadow-2xs"
                      >
                        Home
                      </Link>

                      {/* Saree Collections */}
                      <div className="rounded-2xl bg-purple-50/70 p-3.5 border border-purple-100">
                        <Link
                          href="/sarees"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center justify-between font-bold text-xs uppercase tracking-wider text-purple-950 mb-2"
                        >
                          <span>Saree Collections</span>
                          <span className="text-[11px] text-purple-700 font-semibold normal-case">View All →</span>
                        </Link>
                        <div className="grid grid-cols-1 gap-1.5">
                          {SAREE_COLLECTIONS.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/sarees?collection=${sub.slug}`}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="text-center py-2 px-3 rounded-xl bg-white text-stone-800 text-xs font-semibold shadow-2xs border border-purple-100 hover:bg-purple-100 transition-colors"
                            >
                              <span>{sub.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* About Us */}
                      <Link
                        href="/about"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="w-full text-center py-2.5 px-4 rounded-full bg-stone-100 hover:bg-amber-400 hover:text-stone-950 font-bold text-xs uppercase tracking-wider text-stone-900 transition-colors shadow-2xs"
                      >
                        About Us
                      </Link>
                    </div>

                    {/* Track Order & Account */}
                    <div className="pt-2 border-t border-stone-100 space-y-1">
                      <Link
                        href="/track-order"
                        onClick={() => setIsMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
                      >
                        <Package className="w-4 h-4 text-purple-600" />
                        <span>Track Order</span>
                      </Link>

                      {session ? (
                        <>
                          <Link
                            href="/account"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
                          >
                            <User className="w-4 h-4 text-purple-600" />
                            <span>My Account &amp; Orders</span>
                          </Link>
                          <Link
                            href="/account#saved-sarees"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-stone-700 text-xs font-semibold hover:bg-stone-50 transition-colors"
                          >
                            <Heart className="w-4 h-4 text-rose-500" />
                            <span>Saved Sarees</span>
                          </Link>
                          {((session.user as any)?.role === 'admin' || (session.user as any)?.role === 'worker') && (
                            <Link
                              href="/admin"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-purple-100 text-purple-900 text-xs font-bold"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>{(session.user as any)?.role === 'worker' ? 'Staff Console' : 'Admin Console'}</span>
                            </Link>
                          )}
                          <button
                            onClick={() => { setIsMobileMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-rose-600 text-xs font-semibold hover:bg-rose-50 rounded-xl transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            <span>Sign Out</span>
                          </button>
                        </>
                      ) : (
                        <Link
                          href="/login"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center gap-2 px-3 py-2 rounded-xl text-stone-800 text-xs font-bold hover:bg-stone-50 transition-colors"
                        >
                          <User className="w-4 h-4 text-stone-500" />
                          <span>Sign In / Register</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>

                {/* Mobile WhatsApp CTA */}
                <div className="p-4 pb-[max(1rem,env(safe-area-inset-bottom,0px))] border-t border-stone-100">
                  <a
                    href="https://wa.me/916374966736"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-emerald-600 text-white font-bold text-xs shadow-md"
                  >
                    <Phone className="w-4 h-4" />
                    <span>WhatsApp: +91 6374966736</span>
                  </a>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

      <CartDrawer />
    </>
  )
}
