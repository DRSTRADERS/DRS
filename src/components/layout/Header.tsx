'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { 
  ShoppingBag, 
  Search, 
  Menu, 
  X, 
  Package, 
  Phone, 
  User, 
  Sparkles, 
  ShieldCheck, 
  ArrowRight,
  LogOut,
  ChevronDown,
  TrendingUp,
  Tag,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartDrawer from '@/components/cart/CartDrawer'
import { useSession, signOut } from 'next-auth/react'

const trendingKeywords = [
  { label: 'Silk Sarees', path: '/clothes?subcategory=silk', icon: '👗' },
  { label: 'Kanchipuram Silk', path: '/clothes?search=kanchipuram', icon: '✨' },
  { label: 'Cotton Daily Wear', path: '/clothes?subcategory=cotton', icon: '🌸' },
  { label: 'Cocopeat 5kg Block', path: '/coconut-products?subcategory=5kg', icon: '🌱' },
  { label: 'Cocopeat 10kg Nursery', path: '/coconut-products?subcategory=10kg', icon: '🌿' },
  { label: 'Farm Grade Coir 20kg', path: '/coconut-products?subcategory=20kg', icon: '🚜' },
]

export default function Header() {
  const router = useRouter()
  const { data: session } = useSession()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [isAccountOpen, setIsAccountOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)

  const { getItemCount, openCart } = useCartStore()
  const itemCount = getItemCount()

  useEffect(() => {
    setIsClient(true)
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close popups on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setIsAccountOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    const query = searchQuery.trim()
    if (!query) return
    setShowSuggestions(false)
    setIsSearchOpen(false)

    // Intelligently route based on keywords
    const lower = query.toLowerCase()
    if (lower.includes('coco') || lower.includes('peat') || lower.includes('coir') || lower.includes('soil')) {
      router.push(`/coconut-products?search=${encodeURIComponent(query)}`)
    } else {
      router.push(`/clothes?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <>
      {/* 1. ULTRA-LUXURY TOP PROMO BAR */}
      <div className="bg-[#0c0817] text-stone-200 px-3 sm:px-4 py-2 text-xs font-medium tracking-wide border-b border-white/5 relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px] tracking-wider uppercase border border-amber-400/30 animate-pulse">
              <Sparkles className="w-3 h-3" /> Special Offer
            </span>
            <span className="text-stone-300 text-xs truncate">
              Use code <strong className="text-amber-300 font-mono tracking-wider">WELCOME10</strong> for 10% OFF • Free Pan-India Delivery on orders above ₹999
            </span>
          </div>

          <div className="hidden md:flex items-center gap-5 text-[11px] text-stone-400 flex-shrink-0">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <CheckCircle2 className="w-3 h-3" /> 100% Genuine Handloom & RO Coir
            </span>
            <span>•</span>
            <a 
              href="tel:6374966736" 
              className="hover:text-amber-300 transition-colors flex items-center gap-1 font-semibold text-stone-300"
            >
              <Phone className="w-3 h-3 text-amber-400" /> Support: +91 6374966736
            </a>
            <span>•</span>
            <span className="text-stone-300">Salem, Tamil Nadu</span>
          </div>
        </div>
      </div>

      {/* 2. MAIN STICKY E-COMMERCE HEADER */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-2xl border-b border-stone-200/90 shadow-[0_10px_35px_-10px_rgba(0,0,0,0.08)] py-2.5 sm:py-3'
            : 'bg-white/90 backdrop-blur-xl border-b border-stone-200/60 py-3 sm:py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            
            {/* Brand Logo & Tagline */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl group-hover:scale-105 transition-all bg-white border border-stone-200/80 p-0.5 flex items-center justify-center">
                <img 
                  src="/logo.jpg" 
                  alt="DRS TRADERS" 
                  className="w-full h-full object-contain rounded-xl" 
                />
              </div>
              <div>
                <div className="font-serif font-extrabold text-xl sm:text-2xl leading-none text-stone-900 tracking-tight flex items-center gap-1.5 group-hover:text-fuchsia-900 transition-colors">
                  <span>DRS TRADERS</span>
                </div>
                <div className="text-[10px] uppercase tracking-widest text-amber-700 font-bold leading-none mt-1">
                  Salem Handloom & Cocopeat
                </div>
              </div>
            </Link>

            {/* Omnibar Smart Search (Desktop & Tablet) */}
            <div 
              ref={searchContainerRef}
              className="hidden md:flex flex-1 max-w-xl relative"
            >
              <form 
                onSubmit={handleSearchSubmit}
                className="w-full relative flex items-center"
              >
                <div className="w-full relative">
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setShowSuggestions(true)}
                    placeholder="Search silk sarees, cotton daily wear, cocopeat blocks..."
                    className="w-full pl-11 pr-24 py-2.5 rounded-full bg-stone-100/90 border border-stone-200/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 focus:border-fuchsia-600 text-stone-900 placeholder-stone-400 text-xs sm:text-sm font-medium transition-all shadow-inner"
                  />
                  <Search className="w-4 h-4 text-stone-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>

                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-4 py-1.5 rounded-full saree-gradient text-white text-xs font-bold hover:shadow-md transition-all active:scale-95"
                >
                  Search
                </button>
              </form>

              {/* Instant Search Suggestions Dropdown */}
              {showSuggestions && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-3xl border border-stone-200/80 shadow-2xl overflow-hidden z-50 animate-scale-in">
                  <div className="p-4 border-b border-stone-100 flex items-center justify-between bg-stone-50/50">
                    <span className="text-xs font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      <TrendingUp className="w-3.5 h-3.5 text-fuchsia-600" />
                      Popular & Trending Searches
                    </span>
                    <span className="text-[11px] text-stone-400">Direct From Salem</span>
                  </div>

                  <div className="p-2 grid grid-cols-2 gap-1">
                    {trendingKeywords.map((item) => (
                      <Link
                        key={item.label}
                        href={item.path}
                        onClick={() => setShowSuggestions(false)}
                        className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-stone-50 text-stone-700 hover:text-fuchsia-900 text-xs font-medium transition-colors"
                      >
                        <span className="text-base">{item.icon}</span>
                        <span className="truncate">{item.label}</span>
                      </Link>
                    ))}
                  </div>

                  <div className="p-3 border-t border-stone-100 bg-purple-50/30 flex items-center justify-between text-xs">
                    <span className="text-stone-500">Need personal shopping help?</span>
                    <a
                      href="https://wa.me/916374966736"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
                    >
                      <span>Chat on WhatsApp</span>
                      <ArrowRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Utility Icons & Navigation */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Mobile Search Trigger */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="md:hidden p-2.5 rounded-2xl hover:bg-stone-100 text-stone-700 transition-colors"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Track Order Pill */}
              <Link
                href="/track-order"
                className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-2xl text-stone-700 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 text-xs font-semibold transition-all border border-stone-200/80 shadow-xs"
              >
                <Package className="w-3.5 h-3.5 text-fuchsia-700" />
                <span>Track Order</span>
              </Link>

              {/* Account Dropdown */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-semibold border border-purple-200/60 transition-all"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-amber-500 text-white font-bold flex items-center justify-center text-[10px] shadow-xs">
                      {(session.user as any)?.name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="hidden sm:inline truncate max-w-[90px]">
                      {(session.user as any)?.name?.split(' ')[0] || 'Account'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-purple-700" />
                  </button>
                ) : (
                  <Link
                    href="/login"
                    className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-2xl text-stone-700 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 text-xs font-semibold transition-all border border-stone-200/80 shadow-xs"
                  >
                    <User className="w-3.5 h-3.5 text-stone-500" />
                    <span>Sign In</span>
                  </Link>
                )}

                {/* Account Popover Menu */}
                {isAccountOpen && session && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-3xl border border-stone-200/80 shadow-2xl p-2 z-50 animate-scale-in">
                    <div className="p-3 border-b border-stone-100">
                      <p className="text-xs font-bold text-stone-900 truncate">{(session.user as any)?.name}</p>
                      <p className="text-[11px] text-stone-400 truncate">{(session.user as any)?.email}</p>
                    </div>

                    <div className="py-1">
                      {(session.user as any)?.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-purple-50 text-purple-900 text-xs font-bold transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-purple-600" />
                          <span>Admin Console</span>
                        </Link>
                      )}
                      <Link
                        href="/account"
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
                      >
                        <User className="w-4 h-4 text-stone-400" />
                        <span>My Profile & Orders</span>
                      </Link>
                      <Link
                        href="/track-order"
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
                      >
                        <Package className="w-4 h-4 text-stone-400" />
                        <span>Track Ongoing Shipment</span>
                      </Link>
                    </div>

                    <div className="pt-1 border-t border-stone-100">
                      <button
                        onClick={() => signOut({ callbackUrl: '/' })}
                        className="w-full flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-rose-50 text-rose-600 text-xs font-semibold transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Shopping Bag Button with Animated Jewel Badge */}
              <button
                onClick={openCart}
                className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-2xl bg-stone-950 hover:bg-fuchsia-950 text-white transition-all duration-300 shadow-md hover:shadow-lg hover:-translate-y-0.5 active:translate-y-0"
                aria-label="Open Shopping Bag"
              >
                <div className="relative">
                  <ShoppingBag className="w-4 h-4 text-amber-300" />
                  {isClient && itemCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 bg-gradient-to-r from-pink-500 to-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-md animate-scale-in">
                      {itemCount > 9 ? '9+' : itemCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline text-xs font-bold tracking-wide">
                  Bag {isClient && itemCount > 0 ? `(${itemCount})` : ''}
                </span>
              </button>

              {/* Mobile Hamburger Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-2xl hover:bg-stone-100 text-stone-800 transition-colors border border-stone-200"
                aria-label="Toggle navigation menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Search Expandable Tray */}
          {isSearchOpen && (
            <div className="md:hidden mt-3 pt-3 border-t border-stone-100 animate-slide-up">
              <form onSubmit={handleSearchSubmit} className="relative">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search sarees, cotton wear, cocopeat..."
                  className="w-full pl-10 pr-20 py-2.5 bg-stone-50 border border-stone-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-fuchsia-500/20 text-xs font-medium"
                  autoFocus
                />
                <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="submit"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1 rounded-xl saree-gradient text-white text-xs font-bold"
                >
                  Go
                </button>
              </form>
            </div>
          )}
        </div>

        {/* 3. SECONDARY CATEGORY STRIP (Desktop Navigation) */}
        <div className="hidden md:block border-t border-stone-100/80 mt-2.5 pt-2">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-6">
                <Link
                  href="/clothes"
                  className="flex items-center gap-1.5 text-stone-800 hover:text-fuchsia-900 transition-colors py-1 group"
                >
                  <span>👗 All Clothes & Sarees</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-purple-100 text-purple-800 font-bold group-hover:bg-purple-200">
                    Hot
                  </span>
                </Link>

                <Link
                  href="/clothes?subcategory=silk"
                  className="text-stone-600 hover:text-fuchsia-900 transition-colors py-1"
                >
                  ✨ Pure Silk Sarees
                </Link>

                <Link
                  href="/clothes?subcategory=cotton"
                  className="text-stone-600 hover:text-fuchsia-900 transition-colors py-1"
                >
                  🌸 Soft Cotton Daily Wear
                </Link>

                <Link
                  href="/coconut-products"
                  className="flex items-center gap-1.5 text-stone-800 hover:text-emerald-800 transition-colors py-1 group"
                >
                  <span>🌿 Coconut Products</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded-md bg-emerald-100 text-emerald-800 font-bold group-hover:bg-emerald-200">
                    Organic
                  </span>
                </Link>

                <Link
                  href="/coconut-products?subcategory=5kg"
                  className="text-stone-600 hover:text-emerald-800 transition-colors py-1"
                >
                  🧱 5kg & 10kg Blocks
                </Link>

                <Link
                  href="/clothes?sort=bestseller"
                  className="text-stone-600 hover:text-stone-900 transition-colors py-1 flex items-center gap-1"
                >
                  <Tag className="w-3 h-3 text-amber-500" />
                  <span>Best Sellers</span>
                </Link>
              </div>

              <div className="flex items-center gap-4 text-stone-500">
                <Link href="/about" className="hover:text-stone-900 transition-colors">
                  About DRS
                </Link>
                <span>•</span>
                <Link href="/contact" className="hover:text-stone-900 transition-colors">
                  Contact
                </Link>
                <span>•</span>
                <a
                  href="https://wa.me/916374966736"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-emerald-600 font-bold hover:text-emerald-700"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  WhatsApp Direct
                </a>
              </div>
            </nav>
          </div>
        </div>

        {/* 4. MOBILE DRAWER NAVIGATION */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200/80 bg-white/95 backdrop-blur-2xl px-5 py-5 shadow-2xl animate-slide-up">
            <nav className="flex flex-col gap-2">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-stone-50 text-stone-900 font-semibold text-sm"
              >
                🏠 Home
              </Link>
              <Link
                href="/clothes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl bg-purple-50/60 text-purple-950 font-bold text-sm"
              >
                <span>👗 Clothes & Silk Sarees</span>
                <span className="text-[10px] px-2 py-0.5 bg-purple-200/60 rounded-full font-bold">Catalog</span>
              </Link>
              <Link
                href="/coconut-products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between p-3 rounded-2xl bg-emerald-50/60 text-emerald-950 font-bold text-sm"
              >
                <span>🌿 Coconut & Cocopeat</span>
                <span className="text-[10px] px-2 py-0.5 bg-emerald-200/60 rounded-full font-bold">Organic</span>
              </Link>
              <Link
                href="/track-order"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-stone-50 text-stone-800 font-medium text-sm"
              >
                <Package className="w-4 h-4 text-stone-500" /> Track Ongoing Order
              </Link>
              <Link
                href={session ? (session.user as any)?.role === 'admin' ? '/admin' : '/account' : '/login'}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-stone-50 text-stone-800 font-medium text-sm"
              >
                <User className="w-4 h-4 text-stone-500" /> 
                {session ? (session.user as any)?.name || 'My Account' : 'Sign In / Register'}
              </Link>
              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-stone-50 text-stone-800 font-medium text-sm"
              >
                About DRS TRADERS
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-2xl hover:bg-stone-50 text-stone-800 font-medium text-sm"
              >
                Contact & Salem Location
              </Link>

              <div className="pt-3 mt-2 border-t border-stone-100 flex flex-col gap-2">
                <a
                  href="tel:6374966736"
                  className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-stone-900 text-white font-bold text-xs shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5 text-amber-400" /> Call Owner: +91 6374966736
                </a>
                <a
                  href="https://wa.me/916374966736"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-sm"
                >
                  <span>Chat on WhatsApp (+91 6374966736)</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  )
}
