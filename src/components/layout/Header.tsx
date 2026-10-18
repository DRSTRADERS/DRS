'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingBag, Search, Menu, X, Package, Phone, User, Sparkles } from 'lucide-react'
import { useCartStore } from '@/store/cart'
import CartDrawer from '@/components/cart/CartDrawer'
import { useSession } from 'next-auth/react'

export default function Header() {
  const { data: session } = useSession()
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isClient, setIsClient] = useState(false)
  const { getItemCount, openCart } = useCartStore()
  const itemCount = getItemCount()

  useEffect(() => {
    setIsClient(true)
    const handleScroll = () => setIsScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <>
      {/* Ultra-Luxury Announcement Bar */}
      <div className="bg-[#0c0817] text-stone-300 px-4 py-2 text-xs font-medium tracking-wide border-b border-white/5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 mx-auto sm:mx-0">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>Grand Festive Sale: Use code <span className="font-bold text-amber-300 px-1.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/30 tracking-wider">WELCOME10</span> for 10% OFF</span>
            <span className="hidden md:inline text-stone-500">•</span>
            <span className="hidden md:inline text-stone-400">Free Pan-India Delivery on orders above ₹999</span>
          </div>
          <div className="hidden sm:flex items-center gap-4 text-[11px] text-stone-400">
            <a href="tel:6374966736" className="hover:text-amber-300 transition-colors flex items-center gap-1">
              <Phone className="w-3 h-3 text-amber-400" /> +91 6374966736
            </a>
            <span>•</span>
            <span className="text-stone-300">Salem, Tamil Nadu</span>
          </div>
        </div>
      </div>

      {/* Main Luxury Sticky Header */}
      <header
        className={`sticky top-0 z-50 transition-all duration-300 ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-xl border-b border-stone-200/80 shadow-[0_4px_30px_-5px_rgba(0,0,0,0.06)] py-3'
            : 'bg-white/90 backdrop-blur-md border-b border-stone-200/50 py-4'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl overflow-hidden shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all bg-white border border-stone-200/80 p-0.5 flex items-center justify-center flex-shrink-0">
                <img src="/logo.jpg" alt="DRS TRADERS" className="w-full h-full object-contain rounded-xl" />
              </div>
              <div>
                <div className="font-serif font-extrabold text-xl leading-tight text-stone-900 tracking-tight group-hover:text-brand-800 transition-colors">
                  DRS TRADERS
                </div>
                <div className="text-[9px] uppercase tracking-widest text-amber-700 font-semibold leading-none mt-0.5">
                  Salem • Pure Silk & Cocopeat
                </div>
              </div>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-8">
              {[
                { label: 'Home', href: '/' },
                { label: 'Clothes & Sarees', href: '/clothes' },
                { label: 'Coconut Products', href: '/coconut-products' },
                { label: 'About Us', href: '/about' },
                { label: 'Contact', href: '/contact' },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-stone-700 hover:text-brand-900 transition-colors relative py-1 group"
                >
                  {item.label}
                  <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-gradient-to-r from-brand-700 to-amber-500 group-hover:w-full transition-all duration-300 rounded-full" />
                </Link>
              ))}
            </nav>

            {/* Right Actions Bar */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Search Toggle */}
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2.5 rounded-full hover:bg-stone-100 text-stone-700 transition-colors"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Track Order */}
              <Link
                href="/track-order"
                className="hidden lg:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-stone-700 hover:bg-stone-100 text-xs font-medium transition-colors border border-stone-200/80"
              >
                <Package className="w-3.5 h-3.5 text-stone-500" />
                <span>Track Order</span>
              </Link>

              {/* Account / User */}
              <Link
                href={session ? (session.user as any)?.role === 'admin' ? '/admin' : '/account' : '/login'}
                className="hidden sm:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-stone-700 hover:bg-stone-100 text-xs font-medium transition-colors border border-stone-200/80"
              >
                <User className="w-3.5 h-3.5 text-stone-500" />
                <span>{session ? (session.user as any)?.name?.split(' ')[0] || 'Account' : 'Sign In'}</span>
              </Link>

              {/* Cart Button */}
              <button
                onClick={openCart}
                className="relative p-2.5 rounded-full bg-stone-900 hover:bg-brand-900 text-white transition-all duration-300 shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
                aria-label="Cart"
              >
                <ShoppingBag className="w-4 h-4" />
                {isClient && itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-gradient-to-r from-pink-500 to-rose-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md border-2 border-white animate-scale-in">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              {/* Mobile Menu Hamburger */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2.5 rounded-full hover:bg-stone-100 text-stone-700 transition-colors"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Expandable Search Drawer */}
          {isSearchOpen && (
            <div className="mt-3 pt-3 border-t border-stone-100 animate-slide-up">
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                <input
                  type="search"
                  placeholder="Search pure silk sarees, cotton wear, cocopeat blocks..."
                  className="w-full pl-11 pr-4 py-3 bg-stone-50 border border-stone-200 rounded-full focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 text-stone-900 placeholder-stone-400 text-sm transition-all"
                  autoFocus
                />
              </div>
            </div>
          )}
        </div>

        {/* Mobile Navigation Menu Drawer */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-stone-200/80 bg-white/95 backdrop-blur-2xl px-5 py-5 shadow-2xl animate-slide-up">
            <nav className="flex flex-col gap-1.5">
              <Link
                href="/"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-stone-800 font-medium transition-colors text-sm"
              >
                Home
              </Link>
              <Link
                href="/clothes"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-purple-50 text-stone-800 font-medium transition-colors text-sm"
              >
                👗 Clothes & Silk Sarees
              </Link>
              <Link
                href="/coconut-products"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-emerald-50 text-stone-800 font-medium transition-colors text-sm"
              >
                🌿 Coconut & Cocopeat Products
              </Link>
              <Link
                href="/track-order"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-stone-800 font-medium transition-colors text-sm"
              >
                <Package className="w-4 h-4 text-stone-500" /> Track Order
              </Link>
              <Link
                href={session ? (session.user as any)?.role === 'admin' ? '/admin' : '/account' : '/login'}
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-stone-800 font-medium transition-colors text-sm"
              >
                <User className="w-4 h-4 text-stone-500" /> {session ? (session.user as any)?.name?.split(' ')[0] || 'My Account' : 'Sign In / Register'}
              </Link>
              <Link
                href="/about"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-stone-800 font-medium transition-colors text-sm"
              >
                About Us
              </Link>
              <Link
                href="/contact"
                onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-stone-50 text-stone-800 font-medium transition-colors text-sm"
              >
                Contact
              </Link>
              
              <div className="pt-2 mt-2 border-t border-stone-100">
                <a
                  href="tel:6374966736"
                  className="flex items-center justify-center gap-2 p-3 rounded-full bg-emerald-600 text-white font-medium text-xs shadow-md transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" /> Call / WhatsApp Support: +91 6374966736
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
