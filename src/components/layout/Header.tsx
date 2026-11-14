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
      {/* ─── Main Header (Luxury Obsidian Wine & Royal Gold) ─── */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-gradient-to-r from-[#0d0114]/98 via-[#1e042a]/98 to-[#0d0114]/98 backdrop-blur-2xl shadow-[0_10px_35px_rgba(0,0,0,0.6)] border-b border-amber-400/30'
            : 'bg-gradient-to-r from-[#12021c] via-[#240636] to-[#12021c] border-b border-amber-400/25 shadow-lg'
        }`}
      >
        {/* Subtle Top Gold Radiance Hairline */}
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-amber-400/70 to-transparent" />

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-2 sm:gap-4 h-16 sm:h-20">
            
            {/* 1. LEFT: Brand Logo */}
            <Link href="/" className="flex items-center gap-2 sm:gap-3 group flex-shrink-0">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl overflow-hidden shadow-lg group-hover:scale-105 transition-all bg-white border-2 border-amber-400/50 p-0.5 shadow-amber-500/10">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-lg sm:rounded-xl" />
              </div>
              <div className="flex flex-col">
                <div className="font-serif font-black text-sm xs:text-base sm:text-2xl leading-none text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-300 to-amber-500 tracking-tight group-hover:from-amber-100 group-hover:to-amber-400 transition-all drop-shadow-sm">
                  DRS TRADERS
                </div>
                <div className="text-[7.5px] sm:text-[9.5px] uppercase tracking-[0.2em] sm:tracking-[0.25em] text-amber-300/90 font-bold mt-0.5 sm:mt-1 font-sans block">
                  Salem, Tamil Nadu
                </div>
              </div>
            </Link>

            {/* 2. CENTRE: Modern Attractive Navigation Buttons */}
            <nav className="hidden lg:flex items-center gap-1 xl:gap-2 bg-white/[0.08] backdrop-blur-xl px-2.5 py-1.5 rounded-full border border-amber-400/30 shadow-[0_4px_20px_rgba(0,0,0,0.25)]">
              {/* Home Button */}
              <Link
                href="/"
                className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-stone-200 hover:text-stone-950 bg-transparent hover:bg-gradient-to-r hover:from-amber-300 hover:to-amber-400 border border-transparent hover:border-amber-300 shadow-xs hover:shadow-amber-400/30 transition-all duration-300 hover:scale-105 active:scale-95"
              >
                Home
              </Link>

              {/* Clothes Button (Dropdown, Pure Text, No Icons) */}
              <div
                ref={clothesRef}
                className="relative"
                onMouseEnter={() => setClothesOpen(true)}
                onMouseLeave={() => setClothesOpen(false)}
              >
                <Link
                  href="/clothes"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 ${
                    clothesOpen
                      ? 'bg-gradient-to-r from-amber-300 to-amber-400 text-stone-950 shadow-md shadow-amber-400/25'
                      : 'text-stone-200 hover:text-stone-950 bg-transparent hover:bg-gradient-to-r hover:from-amber-300 hover:to-amber-400 border border-transparent hover:border-amber-300'
                  }`}
                >
                  <span>Clothes</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${clothesOpen ? 'rotate-180 text-stone-950' : 'text-amber-300'}`} />
                </Link>

                <AnimatePresence>
                  {clothesOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-72 z-50"
                    >
                      <div className="bg-[#12031a]/98 backdrop-blur-2xl rounded-2xl border border-amber-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-3 text-stone-100">
                        <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
                            Clothes Collection
                          </span>
                          <Link href="/clothes" className="text-xs font-bold text-stone-300 hover:text-amber-300 flex items-center gap-1 transition-colors">
                            <span>View All</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                        {CLOTHES_SUBCATEGORIES.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/clothes?subcategory=${sub.slug}`}
                            onClick={() => setClothesOpen(false)}
                            className="block px-3 py-2 rounded-xl hover:bg-white/10 text-stone-200 hover:text-amber-300 transition-colors border border-transparent hover:border-amber-400/20"
                          >
                            <p className="text-xs font-bold tracking-wide">{sub.name}</p>
                            <p className="text-[11px] text-stone-400 leading-tight mt-0.5">{sub.desc}</p>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Coconut Products Button (Dropdown, Pure Text, No Icons) */}
              <div
                ref={coconutRef}
                className="relative"
                onMouseEnter={() => setCoconutOpen(true)}
                onMouseLeave={() => setCoconutOpen(false)}
              >
                <Link
                  href="/coconut-products"
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all duration-300 hover:scale-105 active:scale-95 ${
                    coconutOpen
                      ? 'bg-gradient-to-r from-emerald-400 to-emerald-500 text-stone-950 shadow-md shadow-emerald-400/25'
                      : 'text-stone-200 hover:text-stone-950 bg-transparent hover:bg-gradient-to-r hover:from-emerald-400 hover:to-emerald-500 border border-transparent hover:border-emerald-300'
                  }`}
                >
                  <span>Coconut Products</span>
                  <ChevronDown className={`w-3.5 h-3.5 transition-transform ${coconutOpen ? 'rotate-180 text-stone-950' : 'text-emerald-300'}`} />
                </Link>

                <AnimatePresence>
                  {coconutOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-80 z-50"
                    >
                      <div className="bg-[#051c14]/98 backdrop-blur-2xl rounded-2xl border border-emerald-400/30 shadow-[0_20px_50px_rgba(0,0,0,0.6)] p-3 text-stone-100">
                        <div className="px-3 py-2 border-b border-white/10 mb-1 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-300">
                            Natural Farm Products
                          </span>
                          <Link href="/coconut-products" className="text-xs font-bold text-stone-300 hover:text-emerald-300 flex items-center gap-1 transition-colors">
                            <span>View All</span>
                            <ArrowRight className="w-3 h-3" />
                          </Link>
                        </div>
                        {COCONUT_SUBCATEGORIES.map((sub) => (
                          <Link
                            key={sub.id}
                            href={`/coconut-products?subcategory=${sub.slug}`}
                            onClick={() => setCoconutOpen(false)}
                            className="block px-3 py-2 rounded-xl hover:bg-white/10 text-stone-200 hover:text-emerald-300 transition-colors border border-transparent hover:border-emerald-400/20"
                          >
                            <p className="text-xs font-bold tracking-wide">{sub.name}</p>
                            <p className="text-[11px] text-stone-400 leading-tight mt-0.5">{sub.desc}</p>
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* About Us Button */}
              <Link
                href="/about"
                className="px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider text-stone-200 hover:text-stone-950 bg-transparent hover:bg-gradient-to-r hover:from-amber-300 hover:to-amber-400 border border-transparent hover:border-amber-300 shadow-xs hover:shadow-amber-400/30 transition-all duration-300 hover:scale-105 active:scale-95"
              >
                About Us
              </Link>
            </nav>

            {/* 3. RIGHT: Search · Track · Account · Bag */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              
              {/* Compact Modern Search Bar (Desktop) */}
              <form onSubmit={handleSearchSubmit} className="hidden md:flex relative items-center">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search products..."
                  className="w-28 lg:w-36 xl:w-48 focus:w-56 pl-8 pr-3 py-1.5 rounded-full bg-white/10 hover:bg-white/15 focus:bg-white border border-white/20 focus:border-amber-400 text-xs text-white focus:text-stone-900 placeholder:text-stone-300 focus:placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-amber-400/30 transition-all duration-300"
                />
                <Search className="w-3.5 h-3.5 text-stone-300 absolute left-3 pointer-events-none" />
              </form>

              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2 rounded-full bg-white/10 text-stone-200 hover:text-white transition-colors border border-white/15"
                aria-label="Search"
              >
                <Search className="w-4 h-4 text-amber-300" />
              </button>

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-all shadow-xs"
              >
                <Package className="w-3.5 h-3.5 text-amber-300" />
                <span>Track</span>
              </Link>

              {/* Account Dropdown */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-1 sm:gap-1.5 p-1.5 sm:px-2.5 sm:py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white transition-all"
                    title="Account"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-br from-amber-400 to-pink-500 text-stone-950 text-[11px] font-extrabold flex items-center justify-center shadow">
                      {(session.user as any)?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <ChevronDown className={`w-3.5 h-3.5 text-stone-300 transition-transform hidden sm:block ${isAccountOpen ? 'rotate-180' : ''}`} />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="flex items-center gap-1 sm:gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full text-stone-200 hover:text-white bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold transition-all"
                    title="Sign In"
                  >
                    <User className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-amber-300" />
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

              {/* Shopping Bag Button (Royal Gold Metallic Capsule) */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-1 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-full bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 hover:from-amber-300 hover:to-amber-500 text-stone-950 font-bold transition-all shadow-md hover:shadow-amber-500/40 hover:scale-105 active:scale-95 flex-shrink-0"
                aria-label="Shopping Bag"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4" />
                  {isClient && itemCount > 0 && (
                    <motion.span
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-2 -right-2.5 min-w-[17px] h-[17px] px-1 bg-rose-600 text-white text-[9px] font-extrabold rounded-full flex items-center justify-center shadow-md border-2 border-[#160421]"
                    >
                      {itemCount > 9 ? '9+' : itemCount}
                    </motion.span>
                  )}
                </div>
                <span className="text-xs font-extrabold tracking-wide hidden xs:inline">
                  Bag {isClient && itemCount > 0 ? `(${itemCount})` : ''}
                </span>
              </button>

              {/* Mobile Hamburger Trigger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors border border-white/15 active:scale-95 flex-shrink-0"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5 text-amber-300" /> : <Menu className="w-5 h-5" />}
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
                    placeholder="Search products..."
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

        {/* ─── Mobile Quick Department & Action Bar (Zero Gaps, 1-Tap Access) ─── */}
        <div className="lg:hidden border-t border-amber-400/20 bg-gradient-to-r from-[#0d0114]/95 via-[#1a0425]/95 to-[#0d0114]/95 px-3 py-1.5 backdrop-blur-md shadow-xs">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth" style={{ scrollbarWidth: 'none' }}>
            <Link
              href="/"
              className="flex-shrink-0 px-3 py-1 rounded-full bg-white/10 text-stone-200 hover:text-white hover:bg-white/20 text-[11px] font-bold uppercase tracking-wider transition-all border border-white/10"
            >
              Home
            </Link>
            <Link
              href="/clothes"
              className="flex-shrink-0 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-amber-500 text-stone-950 font-extrabold uppercase tracking-wider text-[11px] shadow-sm transition-all"
            >
              Clothes
            </Link>
            <Link
              href="/coconut-products"
              className="flex-shrink-0 px-3 py-1 rounded-full bg-gradient-to-r from-emerald-400 to-emerald-500 text-stone-950 font-extrabold uppercase tracking-wider text-[11px] shadow-sm transition-all"
            >
              Coconut Products
            </Link>
            <Link
              href="/track-order"
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-white/10 text-stone-200 hover:text-white text-[11px] font-bold tracking-wide transition-all border border-white/10 flex items-center gap-1"
            >
              <Package className="w-3 h-3 text-amber-300" />
              <span>Track</span>
            </Link>
            <Link
              href="/about"
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-white/10 text-stone-200 hover:text-white text-[11px] font-bold tracking-wide transition-all border border-white/10"
            >
              About
            </Link>
            <a
              href="https://wa.me/916374966736"
              target="_blank"
              rel="noopener noreferrer"
              className="flex-shrink-0 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold tracking-wide transition-all flex items-center gap-1 shadow-sm"
            >
              <Phone className="w-3 h-3" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* ─── Mobile Drawer (Centered Attractive Pill Buttons) ─── */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-xs z-40 lg:hidden"
                onClick={() => setIsMobileMenuOpen(false)}
              />

              {/* Slide Drawer */}
              <motion.div
                initial={{ x: '100%' }}
                animate={{ x: 0 }}
                exit={{ x: '100%' }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="fixed top-0 right-0 bottom-0 w-[85%] max-w-sm bg-white z-50 lg:hidden overflow-y-auto shadow-2xl flex flex-col justify-between"
              >
                <div>
                  {/* Drawer Header */}
                  <div className="flex items-center justify-between px-5 py-4 bg-gradient-to-r from-[#12021c] via-[#240636] to-[#12021c] border-b border-amber-400/25 text-white">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-white p-0.5 border border-amber-400/50">
                        <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-md" />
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

                      {/* Clothes */}
                      <div className="rounded-2xl bg-purple-50/60 p-3.5 border border-purple-100">
                        <Link
                          href="/clothes"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center justify-between font-bold text-xs uppercase tracking-wider text-purple-950 mb-2"
                        >
                          <span>Clothes</span>
                          <span className="text-[11px] text-purple-700 font-semibold normal-case">View All →</span>
                        </Link>
                        <div className="grid grid-cols-2 gap-1.5">
                          {CLOTHES_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/clothes?subcategory=${sub.slug}`}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="text-center py-2 px-2.5 rounded-xl bg-white text-stone-800 text-xs font-semibold shadow-2xs border border-purple-100 hover:bg-purple-100 transition-colors"
                            >
                              <span>{sub.name}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {/* Coconut Products */}
                      <div className="rounded-2xl bg-emerald-50/60 p-3.5 border border-emerald-100">
                        <Link
                          href="/coconut-products"
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="flex items-center justify-between font-bold text-xs uppercase tracking-wider text-emerald-950 mb-2"
                        >
                          <span>Coconut Products</span>
                          <span className="text-[11px] text-emerald-700 font-semibold normal-case">View All →</span>
                        </Link>
                        <div className="grid grid-cols-1 gap-1.5">
                          {COCONUT_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/coconut-products?subcategory=${sub.slug}`}
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="text-center py-2 px-3 rounded-xl bg-white text-stone-800 text-xs font-semibold shadow-2xs border border-emerald-100 hover:bg-emerald-100 transition-colors"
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
                          {(session.user as any)?.role === 'admin' && (
                            <Link
                              href="/admin"
                              onClick={() => setIsMobileMenuOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-purple-100 text-purple-900 text-xs font-bold"
                            >
                              <ShieldCheck className="w-4 h-4" />
                              <span>Admin Console</span>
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
                <div className="p-4 border-t border-stone-100">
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
      </header>

      <CartDrawer />
    </>
  )
}
