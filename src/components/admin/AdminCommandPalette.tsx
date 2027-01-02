'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import {
  Search,
  LayoutDashboard,
  Package,
  ShoppingBag,
  FileSpreadsheet,
  Tag,
  Image as ImageIcon,
  MessageSquare,
  Users,
  Settings,
  Plus,
  ExternalLink,
  Moon,
  Sun,
  ArrowRight,
  X,
  Loader2,
  Sparkles,
} from 'lucide-react'
import { useAdminTheme } from './AdminThemeContext'
import { formatPrice } from '@/lib/utils'
import type { StaffPermission } from '@/lib/staffPermissions'

interface CommandEntry {
  id: string
  label: string
  subtitle: string
  href?: string
  external?: boolean
  action?: () => void
  icon: any
  permission?: StaffPermission
  ownerOnly?: boolean
  keywords: string
}

interface SearchOrderHit {
  id: string
  orderNumber: string
  customerName: string
  total: number
  status: string
}

interface SearchProductHit {
  id: string
  title: string
  sku: string | null
  price: number
  stock: number
  isActive: boolean
}

export default function AdminCommandPalette({
  userRole = 'admin',
  permissions = [],
}: {
  userRole?: 'admin' | 'worker'
  permissions?: StaffPermission[]
}) {
  const router = useRouter()
  const prefersReduced = useReducedMotion()
  const { isCommandOpen, closeCommandPalette, theme, toggleTheme } = useAdminTheme()
  const [query, setQuery] = useState('')
  const [orders, setOrders] = useState<SearchOrderHit[]>([])
  const [products, setProducts] = useState<SearchProductHit[]>([])
  const [searching, setSearching] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  const baseCommands = useMemo<CommandEntry[]>(() => {
    const all: CommandEntry[] = [
      {
        id: 'nav-dashboard',
        label: 'Executive Dashboard',
        subtitle: 'Live revenue charts, fulfillment & operations',
        href: '/admin',
        icon: LayoutDashboard,
        permission: 'dashboard',
        keywords: 'home overview analytics metrics kpi v6',
      },
      {
        id: 'nav-orders',
        label: 'Customer Orders',
        subtitle: 'View, pack, dispatch & print A4 labels',
        href: '/admin/orders',
        icon: ShoppingBag,
        permission: 'orders',
        keywords: 'orders dispatch shipping tracking cod',
      },
      {
        id: 'nav-new-product',
        label: 'Add New Saree',
        subtitle: 'Create a new product listing with variants',
        href: '/admin/products/new',
        icon: Plus,
        permission: 'products',
        keywords: 'create saree product inventory catalog',
      },
      {
        id: 'nav-products',
        label: 'Product Catalog',
        subtitle: 'Manage stock, pricing, and saree collections',
        href: '/admin/products',
        icon: Package,
        permission: 'products',
        keywords: 'sarees inventory stock edit',
      },
      {
        id: 'nav-gst',
        label: 'GST Reports (GSTR-1 & GSTR-3B)',
        subtitle: 'Download tax ledgers and filing exports',
        href: '/admin/gst-reports',
        icon: FileSpreadsheet,
        permission: 'gst',
        keywords: 'tax invoice gstr1 gstr3b hsn csv pdf',
      },
      {
        id: 'nav-coupons',
        label: 'Coupons & Discounts',
        subtitle: 'Create and manage promo codes',
        href: '/admin/coupons',
        icon: Tag,
        permission: 'coupons',
        keywords: 'promo discount offer code',
      },
      {
        id: 'nav-banners',
        label: 'Hero Banners',
        subtitle: 'Update homepage promotional slides',
        href: '/admin/banners',
        icon: ImageIcon,
        permission: 'banners',
        keywords: 'hero slides images promotions',
      },
      {
        id: 'nav-whatsapp',
        label: 'Alerts & Messages',
        subtitle: 'WhatsApp templates, SMS & email logs',
        href: '/admin/whatsapp',
        icon: MessageSquare,
        permission: 'alerts',
        keywords: 'whatsapp sms email notifications logs',
      },
      {
        id: 'nav-workers',
        label: 'Worker Access Portal',
        subtitle: 'Manage staff emails and module permissions',
        href: '/admin/workers',
        icon: Users,
        ownerOnly: true,
        keywords: 'staff employees access permissions',
      },
      {
        id: 'nav-settings',
        label: 'Store Settings',
        subtitle: 'Payments, shipping, GSTIN & API keys',
        href: '/admin/settings',
        icon: Settings,
        ownerOnly: true,
        keywords: 'config razorpay meta whatsapp gstin',
      },
      {
        id: 'action-theme',
        label: theme === 'dark' ? 'Switch to Royal Silk Light Mode' : 'Switch to Obsidian Dark Mode',
        subtitle: 'Toggle V6 Admin Panel visual theme',
        action: () => toggleTheme(),
        icon: theme === 'dark' ? Sun : Moon,
        keywords: 'theme dark light mode appearance',
      },
      {
        id: 'nav-storefront',
        label: 'Open Customer Storefront',
        subtitle: 'Preview drstraders.in in a new tab',
        href: '/',
        external: true,
        icon: ExternalLink,
        keywords: 'storefront live website customer view',
      },
    ]

    return all.filter((cmd) => {
      if (userRole !== 'worker') return true
      if (cmd.ownerOnly) return false
      if (!cmd.permission) return true
      return permissions.includes(cmd.permission)
    })
  }, [permissions, theme, toggleTheme, userRole])

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return baseCommands
    return baseCommands.filter(
      (c) =>
        c.label.toLowerCase().includes(q) ||
        c.subtitle.toLowerCase().includes(q) ||
        c.keywords.includes(q)
    )
  }, [baseCommands, query])

  const flatSelectable = useMemo(() => {
    const list: Array<{ key: string; run: () => void }> = []
    for (const c of filteredCommands) {
      list.push({
        key: c.id,
        run: () => {
          closeCommandPalette()
          if (c.action) {
            c.action()
          } else if (c.href) {
            if (c.external) {
              window.open(c.href, '_blank', 'noopener,noreferrer')
            } else {
              router.push(c.href)
            }
          }
        },
      })
    }
    for (const o of orders) {
      list.push({
        key: `order-${o.id}`,
        run: () => {
          closeCommandPalette()
          router.push(`/admin/orders/${o.id}`)
        },
      })
    }
    for (const p of products) {
      list.push({
        key: `prod-${p.id}`,
        run: () => {
          closeCommandPalette()
          router.push(`/admin/products/${p.id}/edit`)
        },
      })
    }
    return list
  }, [closeCommandPalette, filteredCommands, orders, products, router])

  useEffect(() => {
    if (!isCommandOpen) {
      setQuery('')
      setOrders([])
      setProducts([])
      setActiveIndex(0)
      return
    }
    const timer = setTimeout(() => inputRef.current?.focus(), 40)
    return () => clearTimeout(timer)
  }, [isCommandOpen])

  useEffect(() => {
    if (!isCommandOpen) return
    const q = query.trim()
    if (q.length < 2) {
      setOrders([])
      setProducts([])
      setSearching(false)
      return
    }
    let cancelled = false
    setSearching(true)
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/admin/command-search?q=${encodeURIComponent(q)}`, {
          cache: 'no-store',
        })
        if (!res.ok || cancelled) return
        const data = await res.json()
        if (!cancelled) {
          setOrders(Array.isArray(data.orders) ? data.orders : [])
          setProducts(Array.isArray(data.products) ? data.products : [])
          setActiveIndex(0)
        }
      } catch {
        // Ignore transient search error
      } finally {
        if (!cancelled) setSearching(false)
      }
    }, 220)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [isCommandOpen, query])

  useEffect(() => {
    if (!isCommandOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        closeCommandPalette()
      } else if (e.key === 'ArrowDown') {
        e.preventDefault()
        setActiveIndex((prev) =>
          flatSelectable.length > 0 ? (prev + 1) % flatSelectable.length : 0
        )
      } else if (e.key === 'ArrowUp') {
        e.preventDefault()
        setActiveIndex((prev) =>
          flatSelectable.length > 0
            ? (prev - 1 + flatSelectable.length) % flatSelectable.length
            : 0
        )
      } else if (e.key === 'Enter' && flatSelectable[activeIndex]) {
        e.preventDefault()
        flatSelectable[activeIndex].run()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeIndex, closeCommandPalette, flatSelectable, isCommandOpen])

  const isDark = theme === 'dark'

  return (
    <AnimatePresence>
      {isCommandOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-start justify-center pt-[10vh] sm:pt-[14vh] px-3 sm:px-4"
          role="dialog"
          aria-modal="true"
          aria-label="V6 Admin Command Palette"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0 : 0.15 }}
            onClick={closeCommandPalette}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
          />

          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: prefersReduced ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className={`relative z-10 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden border ${
              isDark
                ? 'bg-[#190717]/95 border-amber-400/30 text-stone-100'
                : 'bg-white/95 border-purple-200/80 text-gray-900'
            } backdrop-blur-2xl`}
          >
            {/* Search Input Header */}
            <div
              className={`flex items-center gap-3 px-4 sm:px-5 py-3.5 border-b ${
                isDark ? 'border-amber-400/20' : 'border-gray-100'
              }`}
            >
              <Search
                className={`w-4 h-4 shrink-0 ${isDark ? 'text-amber-300' : 'text-[#4A0D28]'}`}
              />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setActiveIndex(0)
                }}
                placeholder="Search pages, order # (e.g. DRS-), customer, or saree SKU..."
                className={`w-full bg-transparent text-sm font-medium focus:outline-none ${
                  isDark
                    ? 'text-white placeholder:text-stone-400'
                    : 'text-gray-900 placeholder:text-gray-400'
                }`}
              />
              {searching && (
                <Loader2 className="w-4 h-4 animate-spin text-amber-500 shrink-0" />
              )}
              <button
                type="button"
                onClick={closeCommandPalette}
                className={`p-1.5 rounded-xl transition-colors ${
                  isDark
                    ? 'text-stone-400 hover:text-white hover:bg-white/10'
                    : 'text-gray-400 hover:text-gray-700 hover:bg-gray-100'
                }`}
                aria-label="Close command palette"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[58vh] overflow-y-auto p-2.5 sm:p-3 space-y-3">
              {/* Live Orders Matches */}
              {orders.length > 0 && (
                <div>
                  <div
                    className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${
                      isDark ? 'text-amber-300/80' : 'text-purple-700'
                    }`}
                  >
                    Matching Customer Orders
                  </div>
                  <div className="space-y-1">
                    {orders.map((order) => {
                      const idx = flatSelectable.findIndex((x) => x.key === `order-${order.id}`)
                      const active = idx === activeIndex
                      return (
                        <button
                          key={order.id}
                          type="button"
                          onClick={() => flatSelectable[idx]?.run()}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors ${
                            active
                              ? isDark
                                ? 'bg-amber-400/15 border border-amber-400/35'
                                : 'bg-purple-50 border border-purple-200'
                              : 'border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                              <ShoppingBag className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">
                                <span className="font-mono text-amber-500">{order.orderNumber}</span>{' '}
                                · {order.customerName}
                              </div>
                              <div
                                className={`text-[11px] capitalize ${
                                  isDark ? 'text-stone-400' : 'text-gray-500'
                                }`}
                              >
                                {formatPrice(order.total)} · {order.status.replace(/_/g, ' ')}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Live Products Matches */}
              {products.length > 0 && (
                <div>
                  <div
                    className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider ${
                      isDark ? 'text-amber-300/80' : 'text-purple-700'
                    }`}
                  >
                    Matching Sarees
                  </div>
                  <div className="space-y-1">
                    {products.map((prod) => {
                      const idx = flatSelectable.findIndex((x) => x.key === `prod-${prod.id}`)
                      const active = idx === activeIndex
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => flatSelectable[idx]?.run()}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors ${
                            active
                              ? isDark
                                ? 'bg-amber-400/15 border border-amber-400/35'
                                : 'bg-purple-50 border border-purple-200'
                              : 'border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-xl bg-fuchsia-500/15 text-fuchsia-400 flex items-center justify-center shrink-0">
                              <Package className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{prod.title}</div>
                              <div
                                className={`text-[11px] ${
                                  isDark ? 'text-stone-400' : 'text-gray-500'
                                }`}
                              >
                                {formatPrice(prod.price)} · Stock: {prod.stock}
                                {prod.sku ? ` · ${prod.sku}` : ''}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Quick Navigation & Actions */}
              {filteredCommands.length > 0 && (
                <div>
                  <div
                    className={`px-3 pb-1.5 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                      isDark ? 'text-stone-400' : 'text-gray-400'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>V6 Quick Commands &amp; Navigation</span>
                  </div>
                  <div className="space-y-1">
                    {filteredCommands.map((cmd) => {
                      const idx = flatSelectable.findIndex((x) => x.key === cmd.id)
                      const active = idx === activeIndex
                      const Icon = cmd.icon
                      return (
                        <button
                          key={cmd.id}
                          type="button"
                          onClick={() => flatSelectable[idx]?.run()}
                          onMouseEnter={() => setActiveIndex(idx)}
                          className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-2xl text-left transition-colors ${
                            active
                              ? isDark
                                ? 'bg-amber-400/15 border border-amber-400/35'
                                : 'bg-purple-50 border border-purple-200'
                              : 'border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                                isDark
                                  ? 'bg-white/10 text-amber-300'
                                  : 'bg-purple-50 text-[#4A0D28]'
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-bold truncate">{cmd.label}</div>
                              <div
                                className={`text-[11px] truncate ${
                                  isDark ? 'text-stone-400' : 'text-gray-500'
                                }`}
                              >
                                {cmd.subtitle}
                              </div>
                            </div>
                          </div>
                          <ArrowRight className="w-3.5 h-3.5 opacity-60 shrink-0" />
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {flatSelectable.length === 0 && !searching && (
                <div className="py-10 text-center text-xs text-gray-400">
                  No matching commands, orders, or sarees found for &ldquo;{query}&rdquo;.
                </div>
              )}
            </div>

            {/* Footer Hints */}
            <div
              className={`px-4 py-2.5 border-t text-[11px] flex items-center justify-between ${
                isDark
                  ? 'border-amber-400/15 bg-black/30 text-stone-400'
                  : 'border-gray-100 bg-gray-50/70 text-gray-500'
              }`}
            >
              <span>↑↓ Navigate · ↵ Open · Esc Close</span>
              <span className="font-bold text-amber-500">DRS V6 Command</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
