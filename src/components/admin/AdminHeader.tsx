'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { ExternalLink, Mail, Moon, Plus, Search, ShieldCheck, Sparkles, Sun } from 'lucide-react'
import { useAdminTheme } from './AdminThemeContext'
import type { StaffPermission } from '@/lib/staffPermissions'

interface AdminHeaderProps {
  adminEmail?: string
  userRole?: 'admin' | 'worker'
  designation?: string
  permissions?: StaffPermission[]
}

export default function AdminHeader({
  adminEmail,
  userRole = 'admin',
  designation,
  permissions = [],
}: AdminHeaderProps) {
  const pathname = usePathname()
  const { data: session } = useSession()
  const { theme, toggleTheme, openCommandPalette } = useAdminTheme()
  const isDark = theme === 'dark'
  const loggedInEmail = session?.user?.email || adminEmail
  const canManageProducts = userRole !== 'worker' || permissions.includes('products')

  const getPageTitle = () => {
    if (pathname === '/admin') return 'Executive Dashboard'
    if (pathname.startsWith('/admin/products/new')) return 'Add New Product'
    if (pathname.includes('/edit')) return 'Edit Product Details'
    if (pathname.startsWith('/admin/products')) return 'Product Inventory & Catalog'
    if (pathname.startsWith('/admin/orders/')) return 'Order Full Details'
    if (pathname.startsWith('/admin/orders')) return 'Customer Orders'
    if (pathname.startsWith('/admin/gst-reports')) return 'GST Reports (GSTR-1 & GSTR-3B)'
    if (pathname.startsWith('/admin/coupons')) return 'Coupons & Discount Manager'
    if (pathname.startsWith('/admin/banners')) return 'Store Banners & Promotions'
    if (pathname.startsWith('/admin/whatsapp')) return 'WhatsApp Notifications'
    if (pathname.startsWith('/admin/workers')) return 'Worker Access Portal'
    if (pathname.startsWith('/admin/settings')) return 'Store Configuration'
    return 'Admin Management'
  }

  return (
    <header
      className={`mb-6 lg:mb-8 backdrop-blur-xl rounded-3xl p-4 sm:p-5 shadow-sm flex flex-col xl:flex-row items-start xl:items-center justify-between gap-4 border transition-colors ${
        isDark
          ? 'bg-[#20091B]/90 border-amber-400/20 shadow-black/30'
          : 'bg-white/80 border-white/80 shadow-purple-950/5'
      }`}
    >
      <div className="min-w-0 max-w-full">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-extrabold tracking-wide bg-gradient-to-r from-[#3D0814] to-[#6B133A] text-amber-200 border border-amber-400/40 inline-flex items-center gap-1 shadow-xs">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>V6 Console</span>
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold flex items-center gap-1.5 border ${
              isDark
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
                : 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border-purple-200/50'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Store Active
          </span>
          {loggedInEmail && (
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 max-w-full truncate border ${
                isDark
                  ? 'bg-white/10 text-amber-100 border-white/15'
                  : 'bg-emerald-50 text-emerald-800 border-emerald-200/70'
              }`}
              title={`Logged in as ${loggedInEmail}`}
            >
              <Mail className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-amber-300' : 'text-emerald-600'}`} />
              <span className="truncate">{loggedInEmail}</span>
            </span>
          )}
          <span
            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 border ${
              isDark
                ? 'bg-amber-400/15 text-amber-200 border-amber-400/30'
                : 'bg-amber-50 text-amber-800 border-amber-200/70'
            }`}
          >
            <ShieldCheck className={`w-3 h-3 flex-shrink-0 ${isDark ? 'text-amber-300' : 'text-amber-600'}`} />
            <span>{userRole === 'worker' ? designation || 'Store Staff' : 'Owner Admin'}</span>
          </span>
          <span className={`text-xs font-medium ${isDark ? 'text-stone-400' : 'text-gray-400'}`}>
            · Salem, Tamil Nadu
          </span>
        </div>
        <h1
          className={`font-display text-2xl sm:text-3xl font-bold bg-gradient-to-r bg-clip-text text-transparent ${
            isDark
              ? 'from-amber-200 via-amber-100 to-white'
              : 'from-gray-900 via-purple-950 to-pink-900'
          }`}
        >
          {getPageTitle()}
        </h1>
      </div>

      <div className="flex items-center gap-2 w-full xl:w-auto justify-start sm:justify-end flex-wrap">
        {/* V6 Command Palette Trigger */}
        <button
          type="button"
          onClick={openCommandPalette}
          className={`inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold border transition-all hover:-translate-y-0.5 ${
            isDark
              ? 'bg-white/10 hover:bg-white/15 text-amber-100 border-amber-300/25'
              : 'bg-purple-50/70 hover:bg-purple-100/80 text-purple-950 border-purple-200/70'
          }`}
          title="Quick Command Search (Ctrl+K)"
        >
          <Search className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300' : 'text-[#4A0D28]'}`} />
          <span className="whitespace-nowrap">Quick Search</span>
          <kbd
            className={`hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono rounded-md border ${
              isDark
                ? 'bg-black/40 text-amber-200 border-amber-400/25'
                : 'bg-white text-gray-500 border-gray-200'
            }`}
          >
            ⌘K
          </kbd>
        </button>

        {/* V6 Theme Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold border transition-all hover:-translate-y-0.5 ${
            isDark
              ? 'bg-amber-400/15 hover:bg-amber-400/25 text-amber-200 border-amber-400/35'
              : 'bg-white hover:bg-stone-50 text-stone-800 border-stone-200 shadow-xs'
          }`}
          aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={isDark ? 'Switch to Royal Silk Light Mode' : 'Switch to Obsidian Dark Mode'}
        >
          {isDark ? (
            <>
              <Sun className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">Light</span>
            </>
          ) : (
            <>
              <Moon className="w-3.5 h-3.5 text-[#4A0D28]" />
              <span className="hidden sm:inline">Dark</span>
            </>
          )}
        </button>

        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl text-xs font-semibold border shadow-sm transition-all hover:-translate-y-0.5 whitespace-nowrap ${
            isDark
              ? 'bg-white/10 hover:bg-white/15 text-stone-100 border-white/15'
              : 'bg-white hover:bg-gray-50 text-gray-700 border-gray-200'
          }`}
          title="Open customer storefront in a new tab"
        >
          <ExternalLink className={`w-3.5 h-3.5 ${isDark ? 'text-amber-300' : 'text-purple-600'}`} />
          <span>Customer View</span>
        </Link>

        {canManageProducts && !pathname.startsWith('/admin/products/new') && (
          <Link
            href="/admin/products/new"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#240418] text-xs font-bold shadow-md shadow-amber-500/20 hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Product</span>
          </Link>
        )}
      </div>
    </header>
  )
}
