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
  Clock,
  Layers
} from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartDrawer from '@/components/cart/CartDrawer'
import { useSession, signOut } from 'next-auth/react'
import { STORE_CATEGORIES, CLOTHES_SUBCATEGORIES, COCONUT_SUBCATEGORIES } from '@/lib/constants'

const trendingKeywords = [
  { label: 'Silk Sarees', path: '/clothes?subcategory=saree', icon: '✨' },
  { label: 'Cotton Shirts', path: '/clothes?subcategory=shirt', icon: '👔' },
  { label: 'Traditional Vestis / Dhotis', path: '/clothes?subcategory=vesti', icon: '🥻' },
  { label: 'Cocopeat Bricks 5kg', path: '/coconut-products?subcategory=cocopeat-bricks', icon: '🧱' },
  { label: 'Cold Pressed Coconut Oil', path: '/coconut-products?subcategory=coconut-oil', icon: '🪔' },
  { label: 'Eco Coir Scrubbers', path: '/coconut-products?subcategory=coconut-scrubber', icon: '🧽' },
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
  const [clothesDropdownOpen, setClothesDropdownOpen] = useState(false)
  const [coconutDropdownOpen, setCoconutDropdownOpen] = useState(false)
  
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const accountRef = useRef<HTMLDivElement>(null)
  const clothesRef = useRef<HTMLDivElement>(null)
  const coconutRef = useRef<HTMLDivElement>(null)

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
      if (clothesRef.current && !clothesRef.current.contains(e.target as Node)) {
        setClothesDropdownOpen(false)
      }
      if (coconutRef.current && !coconutRef.current.contains(e.target as Node)) {
        setCoconutDropdownOpen(false)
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

    const lower = query.toLowerCase()
    if (lower.includes('coco') || lower.includes('peat') || lower.includes('oil') || lower.includes('scrub') || lower.includes('brick')) {
      router.push(`/coconut-products?search=${encodeURIComponent(query)}`)
    } else {
      router.push(`/clothes?search=${encodeURIComponent(query)}`)
    }
  }

  return (
    <>
      {/* 1. TOP ANNOUNCEMENT BAR */}
      <div className="bg-[#0c0817] text-stone-200 px-3 sm:px-4 py-2 text-xs font-medium tracking-wide border-b border-white/5 relative z-50">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap">
            <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold text-[10px] tracking-wider uppercase border border-amber-400/30">
              <Sparkles className="w-3 h-3" /> Salem Direct
            </span>
            <span className="text-stone-300 text-xs truncate">
              Clothes (Shirt, Saree, Pant, Vesti) & Natural Coconut Products — Pan-India Delivery
            </span>
          </div>

          <div className="hidden md:flex items-center gap-5 text-[11px] text-stone-400 flex-shrink-0">
            <span className="flex items-center gap-1 text-emerald-400 font-medium">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% Genuine Guaranteed
            </span>
            <a
              href="https://wa.me/916374966736"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-stone-300 hover:text-white transition-colors"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>+91 6374966736</span>
            </a>
          </div>
        </div>
      </div>

      {/* 2. MAIN NAVIGATION HEADER */}
      <header
        className={`sticky top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl shadow-md py-2.5 border-b border-stone-200/80'
            : 'bg-white/90 backdrop-blur-md py-3.5 border-b border-stone-100'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between gap-4 lg:gap-8">
            
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 group flex-shrink-0">
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl overflow-hidden shadow-md group-hover:shadow-xl group-hover:scale-105 transition-all bg-white border border-stone-200/80 p-0.5 flex items-center justify-center">
                <img 
                  src="/logo.jpg" 
                  alt="DRS TRADERS" 
                  className="w-full h-full object-contain rounded-xl" 
                />
              </div>
              <div>
                <div className="font-serif font-extrabold text-xl sm:text-2xl leading-none text-stone-900 tracking-tight group-hover:text-fuchsia-900 transition-colors">
                  DRS TRADERS
                </div>
                <div className="text-[10px] uppercase tracking-widest text-amber-700 font-bold leading-none mt-1">
                  Clothes & Coconut Products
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
                    placeholder="Search Shirt, Saree, Pant, Vesti, Cocopeat Bricks, Coconut Oil..."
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
                      Popular Categories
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
                    <span className="text-stone-500">Need order or custom quote assistance?</span>
                    <a
                      href="https://wa.me/916374966736"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-emerald-700 hover:underline flex items-center gap-1"
                    >
                      <span>WhatsApp Us</span>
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

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-2xl text-stone-700 hover:text-stone-900 bg-stone-50 hover:bg-stone-100 text-xs font-semibold transition-all border border-stone-200/80 shadow-xs"
              >
                <Package className="w-3.5 h-3.5 text-fuchsia-700" />
                <span>Track Order</span>
              </Link>

              {/* User Account / Admin */}
              <div ref={accountRef} className="relative">
                {session ? (
                  <button
                    onClick={() => setIsAccountOpen(!isAccountOpen)}
                    className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 text-xs font-semibold border border-purple-200/60 transition-all"
                  >
                    <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-purple-600 to-amber-500 text-white font-bold flex items-center justify-center text-[10px]">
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

                {/* Account Menu */}
                {isAccountOpen && session && (
                  <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-3xl border border-stone-200/80 shadow-2xl p-2 z-50 animate-scale-in">
                    <div className="p-3 border-b border-stone-100">
                      <p className="text-xs font-bold text-stone-900 truncate">
                        {(session.user as any)?.name || 'Valued Customer'}
                      </p>
                      <p className="text-[11px] text-stone-500 truncate">
                        {(session.user as any)?.email}
                      </p>
                      {(session.user as any)?.role === 'admin' && (
                        <span className="inline-block mt-1 text-[10px] font-bold uppercase tracking-wider text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">
                          Store Admin
                        </span>
                      )}
                    </div>

                    <div className="py-1">
                      {(session.user as any)?.role === 'admin' && (
                        <Link
                          href="/admin"
                          onClick={() => setIsAccountOpen(false)}
                          className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-purple-50 text-purple-700 text-xs font-semibold transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4" />
                          <span>Admin Console</span>
                        </Link>
                      )}

                      <Link
                        href="/track-order"
                        onClick={() => setIsAccountOpen(false)}
                        className="flex items-center gap-2.5 p-2.5 rounded-2xl hover:bg-stone-50 text-stone-700 text-xs font-medium transition-colors"
                      >
                        <Package className="w-4 h-4" />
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

              {/* Shopping Bag */}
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

              {/* Mobile Menu Toggle */}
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
                  placeholder="Search Shirt, Saree, Pant, Vesti, Cocopeat..."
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

        {/* 3. DEDICATED CATEGORIES BAR (Desktop) */}
        <div className="hidden md:block border-t border-stone-100/90 mt-2.5 pt-2">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <nav className="flex items-center justify-between text-xs font-semibold">
              <div className="flex items-center gap-8">
                
                {/* 1. CLOTHES MEGA MENU */}
                <div 
                  ref={clothesRef}
                  className="relative group"
                  onMouseEnter={() => setClothesDropdownOpen(true)}
                  onMouseLeave={() => setClothesDropdownOpen(false)}
                >
                  <Link
                    href="/clothes"
                    className="flex items-center gap-1.5 text-stone-800 hover:text-fuchsia-900 transition-colors py-1 group-hover:text-fuchsia-900"
                  >
                    <span>👗 Clothes</span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-400 group-hover:text-fuchsia-900 transition-transform group-hover:rotate-180" />
                  </Link>

                  {/* Dropdown */}
                  {clothesDropdownOpen && (
                    <div className="absolute left-0 top-full pt-1.5 w-64 z-50">
                      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-2xl p-3 animate-scale-in">
                        <div className="pb-2 mb-2 border-b border-stone-100 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700">
                            Clothes Subcategories
                          </span>
                          <Link href="/clothes" className="text-[10px] font-bold text-stone-400 hover:text-stone-700">
                            View All →
                          </Link>
                        </div>
                        <div className="space-y-1">
                          {CLOTHES_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/clothes?subcategory=${sub.slug}`}
                              onClick={() => setClothesDropdownOpen(false)}
                              className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-purple-50 text-stone-700 hover:text-purple-900 transition-colors"
                            >
                              <span className="text-base">{sub.icon}</span>
                              <div>
                                <p className="font-semibold text-xs text-stone-900">{sub.name}</p>
                                <p className="text-[10px] text-stone-500 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subcategory Direct Shortcuts: Shirt, Saree, Pant, Vesti */}
                <div className="flex items-center gap-4 text-stone-600">
                  <Link href="/clothes?subcategory=shirt" className="hover:text-fuchsia-900 transition-colors">
                    👔 Shirt
                  </Link>
                  <Link href="/clothes?subcategory=saree" className="hover:text-fuchsia-900 transition-colors">
                    ✨ Saree
                  </Link>
                  <Link href="/clothes?subcategory=pant" className="hover:text-fuchsia-900 transition-colors">
                    👖 Pant
                  </Link>
                  <Link href="/clothes?subcategory=vesti" className="hover:text-fuchsia-900 transition-colors">
                    🥻 Vesti
                  </Link>
                </div>

                <div className="h-4 w-px bg-stone-200" />

                {/* 2. COCONUT PRODUCTS MEGA MENU */}
                <div 
                  ref={coconutRef}
                  className="relative group"
                  onMouseEnter={() => setCoconutDropdownOpen(true)}
                  onMouseLeave={() => setCoconutDropdownOpen(false)}
                >
                  <Link
                    href="/coconut-products"
                    className="flex items-center gap-1.5 text-stone-800 hover:text-emerald-800 transition-colors py-1 group-hover:text-emerald-800"
                  >
                    <span>🥥 Coconut Products</span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-400 group-hover:text-emerald-800 transition-transform group-hover:rotate-180" />
                  </Link>

                  {/* Dropdown */}
                  {coconutDropdownOpen && (
                    <div className="absolute left-0 top-full pt-1.5 w-72 z-50">
                      <div className="bg-white rounded-3xl border border-stone-200/90 shadow-2xl p-3 animate-scale-in">
                        <div className="pb-2 mb-2 border-b border-stone-100 flex items-center justify-between">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                            Coconut Subcategories
                          </span>
                          <Link href="/coconut-products" className="text-[10px] font-bold text-stone-400 hover:text-stone-700">
                            View All →
                          </Link>
                        </div>
                        <div className="space-y-1">
                          {COCONUT_SUBCATEGORIES.map((sub) => (
                            <Link
                              key={sub.id}
                              href={`/coconut-products?subcategory=${sub.slug}`}
                              onClick={() => setCoconutDropdownOpen(false)}
                              className="flex items-center gap-2.5 p-2 rounded-2xl hover:bg-emerald-50 text-stone-700 hover:text-emerald-900 transition-colors"
                            >
                              <span className="text-base">{sub.icon}</span>
                              <div>
                                <p className="font-semibold text-xs text-stone-900">{sub.name}</p>
                                <p className="text-[10px] text-stone-500 leading-tight">{sub.desc}</p>
                              </div>
                            </Link>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Subcategory Direct Shortcuts: Cocopeat Bricks, Powder, Coconut, Oil, Scrubber */}
                <div className="hidden lg:flex items-center gap-4 text-stone-600">
                  <Link href="/coconut-products?subcategory=cocopeat-bricks" className="hover:text-emerald-800 transition-colors">
                    🧱 Cocopeat Bricks
                  </Link>
                  <Link href="/coconut-products?subcategory=cocopeat-powder" className="hover:text-emerald-800 transition-colors">
                    🌱 Cocopeat Powder
                  </Link>
                  <Link href="/coconut-products?subcategory=coconut" className="hover:text-emerald-800 transition-colors">
                    🥥 Coconut
                  </Link>
                  <Link href="/coconut-products?subcategory=coconut-oil" className="hover:text-emerald-800 transition-colors">
                    🪔 Coconut Oil
                  </Link>
                  <Link href="/coconut-products?subcategory=coconut-scrubber" className="hover:text-emerald-800 transition-colors">
                    🧽 Scrubber
                  </Link>
                </div>
              </div>

              {/* Direct Support & Trust badge */}
              <div className="flex items-center gap-3">
                <a
                  href="https://wa.me/916374966736"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 hover:bg-emerald-100 transition-colors"
                >
                  <span>💬 WhatsApp Help</span>
                </a>
              </div>
            </nav>
          </div>
        </div>

        {/* 4. MOBILE DRAWER NAVIGATION */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200 bg-white/98 backdrop-blur-2xl px-4 py-5 space-y-4 animate-slide-up shadow-2xl max-h-[80vh] overflow-y-auto">
            {/* Clothes Section */}
            <div className="rounded-3xl bg-purple-50/50 p-4 border border-purple-100">
              <Link 
                href="/clothes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between font-bold text-sm text-purple-950 mb-3"
              >
                <span className="flex items-center gap-2">👗 Clothes (All)</span>
                <span className="text-xs text-purple-700 font-semibold">View All →</span>
              </Link>
              <div className="grid grid-cols-2 gap-2">
                {CLOTHES_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/clothes?subcategory=${sub.slug}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-2xl bg-white text-stone-800 text-xs font-semibold shadow-xs border border-purple-100/60 hover:bg-purple-100 transition-colors"
                  >
                    <span>{sub.icon}</span>
                    <span>{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* Coconut Products Section */}
            <div className="rounded-3xl bg-emerald-50/50 p-4 border border-emerald-100">
              <Link 
                href="/coconut-products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center justify-between font-bold text-sm text-emerald-950 mb-3"
              >
                <span className="flex items-center gap-2">🥥 Coconut Products (All)</span>
                <span className="text-xs text-emerald-700 font-semibold">View All →</span>
              </Link>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COCONUT_SUBCATEGORIES.map((sub) => (
                  <Link
                    key={sub.id}
                    href={`/coconut-products?subcategory=${sub.slug}`}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2 p-2.5 rounded-2xl bg-white text-stone-800 text-xs font-semibold shadow-xs border border-emerald-100/60 hover:bg-emerald-100 transition-colors"
                  >
                    <span>{sub.icon}</span>
                    <span>{sub.name}</span>
                  </Link>
                ))}
              </div>
            </div>

            {/* General Links */}
            <div className="space-y-1 pt-2 border-t border-stone-100">
              <Link
                href="/track-order"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2.5 p-3 rounded-2xl text-stone-800 font-medium text-xs hover:bg-stone-50 transition-colors"
              >
                <Package className="w-4 h-4 text-fuchsia-600" />
                <span>Track Order</span>
              </Link>

              {session ? (
                <>
                  {(session.user as any)?.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 p-3 rounded-2xl bg-purple-100/70 text-purple-900 font-bold text-xs"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Admin Management Console</span>
                    </Link>
                  )}
                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false)
                      signOut({ callbackUrl: '/' })
                    }}
                    className="w-full flex items-center gap-2.5 p-3 rounded-2xl text-rose-600 font-semibold text-xs hover:bg-rose-50 transition-colors text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out ({(session.user as any)?.email})</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="flex items-center gap-2.5 p-3 rounded-2xl text-stone-800 font-bold text-xs hover:bg-stone-50 transition-colors"
                >
                  <User className="w-4 h-4 text-stone-500" />
                  <span>Customer Login / Register</span>
                </Link>
              )}
            </div>

            {/* Direct Contact Footer */}
            <div className="pt-3 border-t border-stone-100">
              <a
                href="https://wa.me/916374966736"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 p-3 rounded-2xl bg-emerald-600 text-white font-bold text-xs shadow-md"
              >
                <Phone className="w-4 h-4" />
                <span>Chat on WhatsApp: +91 6374966736</span>
              </a>
            </div>
          </div>
        )}
      </header>

      {/* Slide-out Cart Drawer */}
      <CartDrawer />
    </>
  )
}
