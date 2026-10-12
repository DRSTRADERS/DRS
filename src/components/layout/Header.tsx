'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ShoppingCart, Search, Menu, X, Package, Phone, User } from 'lucide-react'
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
      <div className="bg-brand-600 text-white px-4 py-2 text-center text-sm font-medium">
        🎉 Grand Opening Sale! Use code <span className="font-bold text-yellow-300">WELCOME10</span> for 10% OFF your first order!
      </div>
      <header className="relative z-50 transition-all duration-300 md:pt-4 md:px-4 py-2 md:py-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 transition-all duration-300 bg-gradient-to-r from-gray-900/95 via-brand-900/95 to-gray-900/95 backdrop-blur-md md:rounded-3xl border border-white/10 py-3 md:py-4 shadow-xl">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-11 h-11 rounded-2xl overflow-hidden shadow-lg flex-shrink-0 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.3)] group-hover:scale-105 transition-all bg-white flex items-center justify-center">
                <img src="/logo.jpg" alt="DRS TRADERS Logo" className="w-full h-full object-contain" />
              </div>
              <div>
                <div className="font-display font-bold text-lg leading-tight text-white tracking-tight">DRS TRADERS</div>
                <div className="text-[10px] uppercase tracking-wider text-brand-200 font-semibold leading-none mt-0.5">Premium Quality</div>
              </div>
            </Link>

            {/* Desktop Nav */}
            <nav className="hidden md:flex items-center gap-1 bg-white/10 px-2 py-1 rounded-full border border-white/10 shadow-inner">
              <Link href="/" className="text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all">
                Home
              </Link>
              <Link href="/clothes" className="text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all">
                Clothes
              </Link>
              <Link href="/coconut-products" className="text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all">
                Coconut Products
              </Link>
              <Link href="/about" className="text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all">
                About
              </Link>
              <Link href="/contact" className="text-sm font-semibold px-4 py-2 rounded-full hover:bg-white/20 text-white/90 hover:text-white transition-all">
                Contact
              </Link>
            </nav>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsSearchOpen(!isSearchOpen)}
                className="p-2 rounded-xl bg-white/5 hover:bg-white/20 text-white transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              <Link
                href="/track-order"
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors border border-white/10 shadow-sm"
              >
                <Package className="w-4 h-4" />
                Track Order
              </Link>

              <Link
                href={session ? (session.user as any)?.role === 'admin' ? '/admin' : '/account' : '/login'}
                className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors border border-white/10 shadow-sm"
              >
                <User className="w-4 h-4" />
                {session ? (session.user as any)?.name?.split(' ')[0] || 'Account' : 'Login'}
              </Link>

              <button
                onClick={openCart}
                className="relative p-2 rounded-xl bg-white/5 hover:bg-white/20 text-white transition-colors"
                aria-label="Cart"
              >
                <ShoppingCart className="w-5 h-5" />
                {isClient && itemCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-pink-500 text-white text-xs font-bold rounded-full flex items-center justify-center shadow-lg border-2 border-brand-900">
                    {itemCount > 9 ? '9+' : itemCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="md:hidden p-2 rounded-xl bg-white/5 hover:bg-white/20 text-white transition-colors"
                aria-label="Menu"
              >
                {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Search Bar */}
          {isSearchOpen && (
            <div className="mt-4 pb-3 border-t border-white/10">
              <div className="relative mt-3">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="search"
                  placeholder="Search sarees, cocopeat..."
                  className="w-full pl-12 pr-4 py-3 bg-white/5 border border-white/10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-white placeholder-gray-400 text-sm shadow-inner transition-all"
                  autoFocus
                />
              </div>
            </div>
          )}
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-white/10 bg-gray-900/95 backdrop-blur-xl px-4 py-4 md:rounded-b-3xl">
            <nav className="flex flex-col gap-2">
              <Link href="/" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-white font-semibold transition-colors">
                Home
              </Link>
              <Link href="/clothes" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-white font-semibold transition-colors">
                Clothes
              </Link>
              <Link href="/coconut-products" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-white font-semibold transition-colors">
                Coconut Products
              </Link>
              <Link href="/track-order" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-brand-200 font-semibold transition-colors">
                <Package className="w-4 h-4" /> Track Order
              </Link>
              <Link href={session ? (session.user as any)?.role === 'admin' ? '/admin' : '/account' : '/login'} onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-brand-200 font-semibold transition-colors">
                <User className="w-4 h-4" /> {session ? (session.user as any)?.name?.split(' ')[0] || 'My Account' : 'Login / Register'}
              </Link>
              <Link href="/about" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-white font-semibold transition-colors">
                About
              </Link>
              <Link href="/contact" onClick={() => setIsMobileMenuOpen(false)}
                className="flex items-center gap-2 p-3.5 rounded-2xl hover:bg-white/10 text-white font-semibold transition-colors">
                Contact
              </Link>
              <a href="tel:6374966736"
                className="flex items-center gap-2 p-3.5 rounded-2xl bg-green-500/20 text-green-300 font-semibold transition-colors">
                <Phone className="w-4 h-4" /> Call / WhatsApp: 6374966736
              </a>
            </nav>
          </div>
        )}
      </header>

      <CartDrawer />
    </>
  )
}
