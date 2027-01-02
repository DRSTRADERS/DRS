'use client'

import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ShoppingBag,
  Package,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  MessageCircle,
  ArrowUpRight,
  Sparkles,
  CheckCircle2,
  Clock,
  Truck,
  Plus,
  ChevronRight,
  ShieldCheck,
  FileSpreadsheet,
  RefreshCw,
  Tag,
  CreditCard,
  Banknote,
  Activity,
  BarChart3,
  Layers,
  Flame,
  Search,
  Loader2,
  AreaChart as AreaChartIcon,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { useAdminTheme } from './AdminThemeContext'

export interface DailySeriesPoint {
  dateKey: string
  label: string
  shortDate: string
  revenue: number
  orders: number
}

export interface PipelineStage {
  status: string
  label: string
  count: number
}

export interface SubcategoryBreakdown {
  slug: string
  name: string
  count: number
}

export interface RecentOrderRow {
  id: string
  orderNumber: string
  customerName: string
  total: number
  status: string
  paymentMode: string
  paymentStatus: string
  createdAtIso: string
}

export interface LowStockProductRow {
  id: string
  title: string
  stock: number
  sku: string | null
  slug: string
}

export interface AnimatedDashboardProps {
  todayRevenue: number
  todayOrderCount: number
  weekRevenue: number
  weekOrderCount: number
  prevWeekRevenue: number
  monthRevenue: number
  monthOrderCount: number
  totalOrdersCount: number
  activeProductsCount: number
  bestsellersCount: number
  outOfStockCount: number
  activeCouponsCount: number
  totalCouponUses: number
  waSent: number
  waFailed: number
  waLiveActive: boolean
  waSimulation: boolean
  waOwnerNumber: string
  canManageOrders: boolean
  canManageProducts: boolean
  dailySeries14: DailySeriesPoint[]
  pipelineStages: PipelineStage[]
  paymentSplit: {
    onlineRevenue: number
    onlineCount: number
    codRevenue: number
    codCount: number
  }
  subcategoryMix: SubcategoryBreakdown[]
  recentOrders: RecentOrderRow[]
  lowStockProducts: LowStockProductRow[]
  serverTimestampIso: string
}

function AnimatedCounter({
  value,
  isCurrency = false,
  durationMs = 850,
}: {
  value: number
  isCurrency?: boolean
  durationMs?: number
}) {
  const prefersReduced = useReducedMotion()
  const [display, setDisplay] = useState<number>(prefersReduced ? value : 0)

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value)
      return
    }
    let rafId = 0
    const start = performance.now()
    const from = 0
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs)
      const eased = 1 - Math.pow(1 - progress, 3)
      setDisplay(Math.round(from + (value - from) * eased))
      if (progress < 1) {
        rafId = requestAnimationFrame(step)
      } else {
        setDisplay(value)
      }
    }
    rafId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(rafId)
  }, [value, durationMs, prefersReduced])

  return <span>{isCurrency ? formatPrice(display) : display.toLocaleString('en-IN')}</span>
}

const STAGE_STYLES: Record<
  string,
  { bar: string; pill: string; darkPill: string; dot: string; icon: typeof Clock }
> = {
  placed: {
    bar: 'from-purple-500 to-fuchsia-500',
    pill: 'bg-purple-100 text-purple-800 border-purple-200',
    darkPill: 'bg-purple-500/20 text-purple-200 border-purple-400/30',
    dot: 'bg-purple-500',
    icon: Clock,
  },
  confirmed: {
    bar: 'from-indigo-500 to-blue-500',
    pill: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    darkPill: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/30',
    dot: 'bg-indigo-500',
    icon: CheckCircle2,
  },
  packed: {
    bar: 'from-amber-400 to-orange-500',
    pill: 'bg-amber-100 text-amber-800 border-amber-200',
    darkPill: 'bg-amber-400/20 text-amber-200 border-amber-400/30',
    dot: 'bg-amber-500',
    icon: Package,
  },
  shipped: {
    bar: 'from-sky-500 to-blue-600',
    pill: 'bg-blue-100 text-blue-800 border-blue-200',
    darkPill: 'bg-sky-500/20 text-sky-200 border-sky-400/30',
    dot: 'bg-blue-500',
    icon: Truck,
  },
  out_for_delivery: {
    bar: 'from-cyan-500 to-teal-500',
    pill: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    darkPill: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/30',
    dot: 'bg-cyan-500',
    icon: Activity,
  },
  delivered: {
    bar: 'from-emerald-500 to-teal-500',
    pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    darkPill: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
    dot: 'bg-emerald-500',
    icon: CheckCircle2,
  },
  cancelled: {
    bar: 'from-rose-400 to-red-500',
    pill: 'bg-rose-100 text-rose-800 border-rose-200',
    darkPill: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
    dot: 'bg-rose-500',
    icon: AlertTriangle,
  },
}

const QUICK_ORDER_STATUSES = [
  { value: 'placed', label: 'Placed' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'packed', label: 'Packed' },
  { value: 'shipped', label: 'Shipped' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
]

const ACTIVE_ORDER_STATUSES = new Set([
  'placed',
  'confirmed',
  'packed',
  'shipped',
  'out_for_delivery',
])

export default function AnimatedDashboardClient(props: AnimatedDashboardProps) {
  const router = useRouter()
  const prefersReduced = useReducedMotion()
  const { theme, openCommandPalette } = useAdminTheme()
  const isDark = theme === 'dark'

  const [chartWindow, setChartWindow] = useState<'7d' | '14d'>('7d')
  const [chartType, setChartType] = useState<'bar' | 'area'>('bar')
  const [selectedDayKey, setSelectedDayKey] = useState<string | null>(null)
  const [isRefreshing, setIsRefreshing] = useState(false)

  // Local optimistic state for inline quick actions
  const [ordersState, setOrdersState] = useState<RecentOrderRow[]>(props.recentOrders)
  const [lowStockState, setLowStockState] = useState<LowStockProductRow[]>(props.lowStockProducts)
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [restockingProductId, setRestockingProductId] = useState<string | null>(null)
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    setOrdersState(props.recentOrders)
  }, [props.recentOrders])

  useEffect(() => {
    setLowStockState(props.lowStockProducts)
  }, [props.lowStockProducts])

  const pushToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text })
    setTimeout(() => setToast(null), 3500)
  }

  const chartPoints = useMemo(() => {
    return chartWindow === '7d' ? props.dailySeries14.slice(-7) : props.dailySeries14
  }, [chartWindow, props.dailySeries14])

  const maxRevenue = useMemo(() => {
    return Math.max(1, ...chartPoints.map((d) => d.revenue))
  }, [chartPoints])

  const chartTotalRevenue = useMemo(
    () => chartPoints.reduce((acc, d) => acc + d.revenue, 0),
    [chartPoints]
  )
  const chartTotalOrders = useMemo(
    () => chartPoints.reduce((acc, d) => acc + d.orders, 0),
    [chartPoints]
  )
  const peakDay = useMemo(() => {
    return chartPoints.reduce<DailySeriesPoint | null>(
      (best, cur) => (!best || cur.revenue > best.revenue ? cur : best),
      null
    )
  }, [chartPoints])

  const activeDay = useMemo(() => {
    if (selectedDayKey) {
      const found = chartPoints.find((d) => d.dateKey === selectedDayKey)
      if (found) return found
    }
    return peakDay && peakDay.revenue > 0 ? peakDay : chartPoints[chartPoints.length - 1] || null
  }, [selectedDayKey, chartPoints, peakDay])

  // Smooth SVG Area Chart Geometry
  const areaGeometry = useMemo(() => {
    const W = 640
    const H = 188
    const padX = 22
    const padTop = 20
    const padBottom = 18
    const usableW = W - padX * 2
    const usableH = H - padTop - padBottom

    const coords = chartPoints.map((pt, idx) => {
      const x =
        chartPoints.length === 1
          ? W / 2
          : padX + (idx / (chartPoints.length - 1)) * usableW
      const y = H - padBottom - (pt.revenue / maxRevenue) * usableH
      return { x: Number(x.toFixed(1)), y: Number(y.toFixed(1)), point: pt }
    })

    if (coords.length === 0) {
      return { W, H, padBottom, linePath: '', areaPath: '', coords: [] }
    }

    let linePath = `M ${coords[0].x} ${coords[0].y}`
    for (let i = 1; i < coords.length; i++) {
      const prev = coords[i - 1]
      const cur = coords[i]
      const midX = Number(((prev.x + cur.x) / 2).toFixed(1))
      linePath += ` C ${midX} ${prev.y}, ${midX} ${cur.y}, ${cur.x} ${cur.y}`
    }

    const first = coords[0]
    const last = coords[coords.length - 1]
    const areaPath = `${linePath} L ${last.x} ${H - padBottom} L ${first.x} ${H - padBottom} Z`

    return { W, H, padBottom, linePath, areaPath, coords }
  }, [chartPoints, maxRevenue])

  const weekGrowthPct = useMemo(() => {
    if (props.prevWeekRevenue <= 0) {
      return props.weekRevenue > 0 ? 100 : 0
    }
    return Math.round(((props.weekRevenue - props.prevWeekRevenue) / props.prevWeekRevenue) * 100)
  }, [props.weekRevenue, props.prevWeekRevenue])

  const pipelineTotal = useMemo(
    () => Math.max(1, props.pipelineStages.reduce((sum, s) => sum + s.count, 0)),
    [props.pipelineStages]
  )

  const totalPaymentCount = props.paymentSplit.onlineCount + props.paymentSplit.codCount
  const onlineSharePct =
    totalPaymentCount > 0 ? Math.round((props.paymentSplit.onlineCount / totalPaymentCount) * 100) : 0
  const codSharePct = totalPaymentCount > 0 ? 100 - onlineSharePct : 0

  const totalWaAttempts = props.waSent + props.waFailed
  const waSuccessRate =
    totalWaAttempts > 0 ? Math.round((props.waSent / totalWaAttempts) * 100) : 0

  const handleRefresh = () => {
    setIsRefreshing(true)
    router.refresh()
    setTimeout(() => setIsRefreshing(false), 750)
  }

  const handleInlineOrderStatus = async (order: RecentOrderRow, nextStatus: string) => {
    if (nextStatus === order.status) return
    const previousStatus = order.status
    setUpdatingOrderId(order.id)
    setOrdersState((prev) =>
      prev.map((o) => (o.id === order.id ? { ...o, status: nextStatus } : o))
    )

    try {
      const res = await fetch(`/api/orders/${order.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: nextStatus,
          note: `Updated inline from V6 Dashboard to ${nextStatus}`,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to update status')
      }
      pushToast(
        'success',
        `Order ${order.orderNumber} updated to ${nextStatus.replace(/_/g, ' ')}.`
      )
      router.refresh()
    } catch (err: any) {
      setOrdersState((prev) =>
        prev.map((o) => (o.id === order.id ? { ...o, status: previousStatus } : o))
      )
      pushToast('error', err.message || 'Could not update order status')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  const handleQuickRestock = async (product: LowStockProductRow) => {
    const nextStock = product.stock + 5
    setRestockingProductId(product.id)
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: nextStock }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Restock failed')
      }
      setLowStockState((prev) =>
        nextStock > 5
          ? prev.filter((item) => item.id !== product.id)
          : prev.map((item) => (item.id === product.id ? { ...item, stock: nextStock } : item))
      )
      pushToast('success', `${product.title} restocked to ${nextStock} units.`)
      router.refresh()
    } catch (err: any) {
      pushToast('error', err.message || 'Could not update product stock')
    } finally {
      setRestockingProductId(null)
    }
  }

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: prefersReduced ? { duration: 0 } : { staggerChildren: 0.06 },
    },
  }

  const itemVariants = {
    hidden: prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 },
    visible: {
      opacity: 1,
      y: 0,
      transition: prefersReduced ? { duration: 0 } : { duration: 0.36, ease: [0.22, 1, 0.36, 1] },
    },
  }

  const cardSurface = isDark
    ? 'bg-[#20091B]/90 border-amber-400/20 shadow-black/25'
    : 'bg-white/90 border-purple-100/80 shadow-purple-950/5'

  const kpis = [
    {
      title: "Today's Revenue",
      rawValue: props.todayRevenue,
      isCurrency: true,
      subtitle: `${props.todayOrderCount} ${props.todayOrderCount === 1 ? 'order' : 'orders'} placed today`,
      icon: TrendingUp,
      gradient: isDark
        ? 'from-emerald-500/15 via-teal-500/5 to-transparent'
        : 'from-emerald-500/15 via-teal-500/5 to-transparent',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-emerald-500/30',
      badge: 'Live Today',
      badgeClass: isDark
        ? 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200',
      pulse: true,
    },
    {
      title: '7-Day Volume',
      rawValue: props.weekRevenue,
      isCurrency: true,
      subtitle: `${props.weekOrderCount} orders · AOV ${
        props.weekOrderCount > 0 ? formatPrice(Math.round(props.weekRevenue / props.weekOrderCount)) : '₹0'
      }`,
      icon: weekGrowthPct < 0 ? TrendingDown : ShoppingBag,
      gradient: 'from-sky-500/15 via-indigo-500/5 to-transparent',
      iconBg: 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white shadow-blue-500/30',
      badge:
        props.prevWeekRevenue === 0 && props.weekRevenue > 0
          ? 'New Momentum'
          : `${weekGrowthPct >= 0 ? '+' : ''}${weekGrowthPct}% vs prev 7d`,
      badgeClass: isDark
        ? weekGrowthPct >= 0
          ? 'bg-sky-500/20 text-sky-200 border-sky-400/30'
          : 'bg-amber-400/20 text-amber-200 border-amber-400/30'
        : weekGrowthPct >= 0
        ? 'bg-sky-100 text-sky-800 border-sky-200'
        : 'bg-amber-100 text-amber-800 border-amber-200',
      pulse: false,
    },
    {
      title: '30-Day Revenue',
      rawValue: props.monthRevenue,
      isCurrency: true,
      subtitle: `${props.monthOrderCount} orders in last 30 days`,
      icon: Sparkles,
      gradient: 'from-purple-500/15 via-fuchsia-500/5 to-transparent',
      iconBg: 'bg-gradient-to-br from-[#5B0E32] to-pink-600 text-white shadow-fuchsia-500/30',
      badge: `${props.totalOrdersCount} Total`,
      badgeClass: isDark
        ? 'bg-purple-500/20 text-purple-200 border-purple-400/30'
        : 'bg-purple-100 text-purple-800 border-purple-200',
      pulse: false,
    },
    {
      title: 'Active Saree Catalog',
      rawValue: props.activeProductsCount,
      isCurrency: false,
      subtitle: `${props.bestsellersCount} bestsellers · ${props.outOfStockCount} out of stock`,
      icon: Package,
      gradient: 'from-amber-500/15 via-orange-500/5 to-transparent',
      iconBg: 'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-amber-500/30',
      badge: `${lowStockState.length} Low Stock`,
      badgeClass: isDark
        ? lowStockState.length > 0
          ? 'bg-amber-400/20 text-amber-200 border-amber-400/30'
          : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30'
        : lowStockState.length > 0
        ? 'bg-amber-100 text-amber-800 border-amber-200'
        : 'bg-emerald-100 text-emerald-800 border-emerald-200',
      pulse: false,
    },
  ]

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-6 lg:space-y-8"
    >
      {/* Inline Action Feedback Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            role="status"
            className={`fixed top-20 right-4 sm:right-8 z-[75] px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2 ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-400'
                : 'bg-rose-600 text-white border-rose-400'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1. V6 Royal Silk Executive Control Banner */}
      <motion.section
        variants={itemVariants}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#240418] via-[#4A0D28] to-[#190424] p-6 sm:p-8 text-white shadow-xl shadow-purple-950/25 border border-amber-400/25"
      >
        {!prefersReduced && (
          <>
            <motion.div
              animate={{ x: [0, 18, 0], y: [0, -12, 0], scale: [1, 1.08, 1] }}
              transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-20 -right-16 w-72 h-72 rounded-full bg-gradient-to-br from-amber-400/25 via-fuchsia-500/20 to-transparent blur-3xl pointer-events-none"
            />
            <motion.div
              animate={{ x: [0, -14, 0], y: [0, 14, 0] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-24 left-1/3 w-64 h-64 rounded-full bg-gradient-to-tr from-pink-500/20 via-purple-500/15 to-transparent blur-3xl pointer-events-none"
            />
          </>
        )}

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-amber-300/35 text-xs font-bold text-amber-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>DRS TRADERS V6 Command Suite</span>
              </span>
              <span
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[11px] font-medium text-amber-100/90"
                suppressHydrationWarning
              >
                <Activity className="w-3 h-3 text-amber-300" />
                Updated{' '}
                {new Date(props.serverTimestampIso).toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Salem Silk Storefront &amp; Operations Pulse
            </h2>
            <p className="text-amber-100/80 text-sm max-w-2xl leading-relaxed">
              Interactive revenue analytics, one-click inline order fulfillment &amp; stock replenishment, and instant command search from one unified V6 cockpit.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto">
            {props.canManageProducts && (
              <Link
                href="/admin/products/new"
                className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-300 to-yellow-300 hover:from-amber-300 hover:to-yellow-200 text-[#240418] font-bold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all hover:-translate-y-0.5 active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Saree</span>
              </Link>
            )}
            <Link
              href="/admin/orders"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs sm:text-sm backdrop-blur-md border border-white/25 transition-all hover:-translate-y-0.5"
            >
              <span>Manage Orders</span>
              <ChevronRight className="w-4 h-4 text-amber-200" />
            </Link>
            <Link
              href="/admin/gst-reports"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-amber-100 font-semibold text-xs sm:text-sm backdrop-blur-md border border-amber-300/25 transition-all hover:-translate-y-0.5"
            >
              <FileSpreadsheet className="w-4 h-4 text-amber-300" />
              <span>GST Reports</span>
            </Link>
            <button
              type="button"
              onClick={openCommandPalette}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-amber-200 font-semibold text-xs border border-white/20 transition-all active:scale-95"
              title="Open V6 Command Search (Ctrl+K)"
            >
              <Search className="w-4 h-4" />
              <span className="hidden sm:inline">⌘K</span>
            </button>
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 sm:py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-amber-200 font-semibold text-xs border border-white/20 transition-all active:scale-95"
              title="Refresh live metrics"
              aria-label="Refresh live metrics"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
          </div>
        </div>
      </motion.section>

      {/* 2. Animated Count-Up KPI Cards */}
      <motion.section
        variants={itemVariants}
        className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5"
      >
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon
          return (
            <motion.div
              key={kpi.title}
              initial={prefersReduced ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.36, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className={`relative overflow-hidden rounded-3xl backdrop-blur-xl border p-5 shadow-sm hover:shadow-xl transition-shadow duration-300 group ${cardSurface}`}
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${kpi.gradient} pointer-events-none opacity-85`} />
              <div className="relative z-10">
                <div className="flex items-center justify-between mb-4">
                  <div
                    className={`w-12 h-12 rounded-2xl ${kpi.iconBg} shadow-md flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1 rounded-full border ${kpi.badgeClass}`}
                  >
                    {kpi.pulse && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />}
                    <span>{kpi.badge}</span>
                  </span>
                </div>

                <div className="text-2xl sm:text-3xl font-display font-bold text-gray-900 tracking-tight mb-1 tabular-nums">
                  <AnimatedCounter value={kpi.rawValue} isCurrency={kpi.isCurrency} />
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-0.5">
                  {kpi.title}
                </div>
                <div className="text-xs text-gray-500/90 font-medium truncate">{kpi.subtitle}</div>
              </div>
            </motion.div>
          )
        })}
      </motion.section>

      {/* 3. Analytics Row: Interactive Bar / Area Velocity Chart + Fulfillment Pipeline */}
      <motion.section
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Interactive Revenue Velocity Chart */}
        <div
          className={`lg:col-span-2 rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between ${cardSurface}`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-gray-100">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-[#4A0D28] to-pink-600 text-amber-200 flex items-center justify-center shadow-sm shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display font-bold text-lg text-gray-900 truncate">
                  Revenue &amp; Order Velocity
                </h3>
                <p className="text-xs text-gray-500 truncate">
                  Switch Bar / Area trend or tap any day to inspect performance
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
              {/* Bar vs Area Toggle */}
              <div
                className={`inline-flex items-center gap-1 p-1 rounded-2xl border ${
                  isDark ? 'bg-black/35 border-amber-400/20' : 'bg-stone-100 border-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setChartType('bar')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    chartType === 'bar'
                      ? 'bg-[#3D0814] text-amber-200 shadow-xs'
                      : isDark
                      ? 'text-stone-300 hover:text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title="Bar Chart View"
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Bar</span>
                </button>
                <button
                  type="button"
                  onClick={() => setChartType('area')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    chartType === 'area'
                      ? 'bg-[#3D0814] text-amber-200 shadow-xs'
                      : isDark
                      ? 'text-stone-300 hover:text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                  title="Area Trendline View"
                >
                  <AreaChartIcon className="w-3.5 h-3.5" />
                  <span>Area</span>
                </button>
              </div>

              {/* 7D vs 14D Toggle */}
              <div
                className={`inline-flex items-center gap-1 p-1 rounded-2xl border ${
                  isDark ? 'bg-black/35 border-amber-400/20' : 'bg-stone-100 border-stone-200'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setChartWindow('7d')
                    setSelectedDayKey(null)
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    chartWindow === '7d'
                      ? 'bg-[#3D0814] text-amber-200 shadow-xs'
                      : isDark
                      ? 'text-stone-300 hover:text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChartWindow('14d')
                    setSelectedDayKey(null)
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    chartWindow === '14d'
                      ? 'bg-[#3D0814] text-amber-200 shadow-xs'
                      : isDark
                      ? 'text-stone-300 hover:text-white'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  14 Days
                </button>
              </div>
            </div>
          </div>

          {/* Selected Day Readout Strip */}
          <div
            className={`grid grid-cols-3 gap-3 my-4 p-3.5 rounded-2xl border ${
              isDark
                ? 'bg-gradient-to-r from-[#2B0A22] via-[#21071B] to-[#2B170A]/60 border-amber-400/20'
                : 'bg-gradient-to-r from-[#FAF5F8] via-white to-[#FFFBEB]/70 border-purple-100/70'
            }`}
          >
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {chartWindow === '7d' ? '7-Day Sum' : '14-Day Sum'}
              </div>
              <div className="text-sm sm:text-base font-display font-bold text-gray-900 tabular-nums mt-0.5">
                {formatPrice(chartTotalRevenue)}
              </div>
              <div className="text-[11px] text-gray-500">{chartTotalOrders} orders</div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                {activeDay ? `${activeDay.shortDate} Focus` : 'Selected Day'}
              </div>
              <div
                className={`text-sm sm:text-base font-display font-bold tabular-nums mt-0.5 ${
                  isDark ? 'text-amber-300' : 'text-[#4A0D28]'
                }`}
              >
                {activeDay ? formatPrice(activeDay.revenue) : '₹0'}
              </div>
              <div className="text-[11px] text-gray-500">
                {activeDay
                  ? `${activeDay.orders} ${activeDay.orders === 1 ? 'order' : 'orders'}`
                  : '0 orders'}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                Peak Day
              </div>
              <div
                className={`text-sm sm:text-base font-display font-bold tabular-nums mt-0.5 ${
                  isDark ? 'text-emerald-300' : 'text-emerald-700'
                }`}
              >
                {peakDay ? formatPrice(peakDay.revenue) : '₹0'}
              </div>
              <div className="text-[11px] text-gray-500">
                {peakDay ? peakDay.shortDate : '—'}
              </div>
            </div>
          </div>

          {/* Animated Chart Canvas */}
          <div className="mt-2 pt-3">
            {chartType === 'bar' ? (
              <div className="h-52 flex items-end justify-between gap-1.5 sm:gap-3 px-1">
                <AnimatePresence mode="wait">
                  {chartPoints.map((point, index) => {
                    const pct =
                      point.revenue > 0
                        ? Math.max(10, Math.round((point.revenue / maxRevenue) * 100))
                        : 4
                    const isSelected = activeDay?.dateKey === point.dateKey
                    return (
                      <button
                        key={`${chartWindow}-${point.dateKey}`}
                        type="button"
                        onClick={() => setSelectedDayKey(point.dateKey)}
                        onMouseEnter={() => setSelectedDayKey(point.dateKey)}
                        className="flex-1 h-full flex flex-col items-center justify-end group focus:outline-none"
                      >
                        <div className="text-[10px] font-bold text-gray-500 mb-1.5 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap hidden sm:block">
                          {point.orders > 0 ? `${point.orders} ord` : '0'}
                        </div>
                        <div className="w-full flex-1 flex items-end justify-center">
                          <motion.div
                            initial={prefersReduced ? { height: `${pct}%` } : { height: '0%' }}
                            animate={{ height: `${pct}%` }}
                            transition={{
                              duration: prefersReduced ? 0 : 0.55,
                              delay: prefersReduced ? 0 : index * 0.035,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                            className={`w-full max-w-[38px] rounded-t-xl transition-all duration-200 relative ${
                              point.revenue === 0
                                ? isDark
                                  ? 'bg-white/10'
                                  : 'bg-stone-200/80'
                                : isSelected
                                ? 'bg-gradient-to-t from-[#3D0814] via-[#7A1845] to-amber-400 shadow-lg shadow-fuchsia-600/20 ring-2 ring-amber-300/70'
                                : 'bg-gradient-to-t from-purple-600/80 via-fuchsia-500/80 to-amber-300/90 group-hover:from-[#3D0814] group-hover:to-amber-400'
                            }`}
                          />
                        </div>
                        <span
                          className={`mt-2 text-[10px] sm:text-[11px] font-bold tracking-tight ${
                            isSelected
                              ? isDark
                                ? 'text-amber-300'
                                : 'text-[#4A0D28]'
                              : 'text-gray-400 group-hover:text-gray-700'
                          }`}
                        >
                          {chartWindow === '7d' ? point.label : point.shortDate.split(' ')[0]}
                        </span>
                      </button>
                    )
                  })}
                </AnimatePresence>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="w-full overflow-hidden">
                  <svg
                    viewBox={`0 0 ${areaGeometry.W} ${areaGeometry.H}`}
                    className="w-full h-44 overflow-visible"
                    role="img"
                    aria-label="Revenue trend area chart"
                  >
                    <defs>
                      <linearGradient id="v6AreaFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
                        <stop offset="60%" stopColor="#9d174d" stopOpacity="0.22" />
                        <stop offset="100%" stopColor="#3d0814" stopOpacity="0.02" />
                      </linearGradient>
                      <linearGradient id="v6StrokeGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#c026d3" />
                        <stop offset="50%" stopColor="#f59e0b" />
                        <stop offset="100%" stopColor="#fbbf24" />
                      </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75, 1].map((ratio) => {
                      const yLine = Math.round(
                        areaGeometry.H -
                          areaGeometry.padBottom -
                          ratio * (areaGeometry.H - 38)
                      )
                      return (
                        <line
                          key={ratio}
                          x1={16}
                          x2={areaGeometry.W - 16}
                          y1={yLine}
                          y2={yLine}
                          stroke={isDark ? 'rgba(255,255,255,0.08)' : 'rgba(120,113,108,0.14)'}
                          strokeDasharray="4 4"
                        />
                      )
                    })}

                    {areaGeometry.areaPath && (
                      <motion.path
                        key={`area-${chartWindow}`}
                        d={areaGeometry.areaPath}
                        fill="url(#v6AreaFill)"
                        initial={prefersReduced ? false : { opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.45 }}
                      />
                    )}
                    {areaGeometry.linePath && (
                      <motion.path
                        key={`line-${chartWindow}`}
                        d={areaGeometry.linePath}
                        fill="none"
                        stroke="url(#v6StrokeGrad)"
                        strokeWidth={3.2}
                        strokeLinecap="round"
                        initial={prefersReduced ? false : { pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
                      />
                    )}

                    {areaGeometry.coords.map(({ x, y, point }) => {
                      const isSelected = activeDay?.dateKey === point.dateKey
                      return (
                        <g
                          key={point.dateKey}
                          className="cursor-pointer"
                          onClick={() => setSelectedDayKey(point.dateKey)}
                          onMouseEnter={() => setSelectedDayKey(point.dateKey)}
                        >
                          <circle cx={x} cy={y} r={16} fill="transparent" />
                          <circle
                            cx={x}
                            cy={y}
                            r={isSelected ? 6 : 4}
                            fill={isSelected ? '#fbbf24' : '#7a1845'}
                            stroke="#ffffff"
                            strokeWidth={2}
                          />
                        </g>
                      )
                    })}
                  </svg>
                </div>

                <div className="flex items-center justify-between px-1">
                  {chartPoints.map((point) => {
                    const isSelected = activeDay?.dateKey === point.dateKey
                    return (
                      <button
                        key={`lbl-${point.dateKey}`}
                        type="button"
                        onClick={() => setSelectedDayKey(point.dateKey)}
                        className={`text-[10px] sm:text-[11px] font-bold tracking-tight ${
                          isSelected
                            ? isDark
                              ? 'text-amber-300'
                              : 'text-[#4A0D28]'
                            : 'text-gray-400 hover:text-gray-700'
                        }`}
                      >
                        {chartWindow === '7d' ? point.label : point.shortDate.split(' ')[0]}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Live Fulfillment Pipeline & Payment Donut */}
        <div
          className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm flex flex-col justify-between ${cardSurface}`}
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-5 pb-3.5 border-b border-gray-100">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                  <Truck className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm sm:text-base text-gray-900 truncate">
                    Fulfillment Pipeline
                  </h3>
                  <p className="text-[11px] text-gray-500 truncate">Live order stage breakdown</p>
                </div>
              </div>
              <Link
                href="/admin/orders"
                className="text-xs font-bold text-purple-700 hover:text-purple-900 hover:underline whitespace-nowrap shrink-0"
              >
                All Orders
              </Link>
            </div>

            <div className="space-y-3">
              {props.pipelineStages.map((stage, i) => {
                const style = STAGE_STYLES[stage.status] || STAGE_STYLES.placed
                const pct = Math.round((stage.count / pipelineTotal) * 100)
                const StageIcon = style.icon
                return (
                  <Link
                    key={stage.status}
                    href={`/admin/orders?status=${stage.status}`}
                    className="block group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span className="inline-flex items-center gap-2 font-semibold text-gray-700 group-hover:text-amber-500 transition-colors">
                        <StageIcon className="w-3.5 h-3.5 text-gray-400 group-hover:text-amber-500" />
                        <span>{stage.label}</span>
                      </span>
                      <span className="font-bold text-gray-900 tabular-nums">
                        {stage.count}{' '}
                        <span className="text-[10px] font-medium text-gray-400">({pct}%)</span>
                      </span>
                    </div>
                    <div
                      className={`h-2 w-full rounded-full overflow-hidden ${
                        isDark ? 'bg-white/10' : 'bg-stone-100'
                      }`}
                    >
                      <motion.div
                        initial={prefersReduced ? { width: `${pct}%` } : { width: '0%' }}
                        animate={{ width: `${stage.count > 0 ? Math.max(4, pct) : 0}%` }}
                        transition={{
                          duration: 0.65,
                          delay: 0.1 + i * 0.04,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className={`h-full rounded-full bg-gradient-to-r ${style.bar}`}
                      />
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Payment Mode Split with Donut Ring */}
          <div className="mt-6 pt-4 border-t border-gray-100">
            <div className="flex items-center justify-between text-xs font-bold text-gray-700 mb-3">
              <span>Payment Mode Mix</span>
              <span className="text-[11px] font-semibold text-gray-400">
                {totalPaymentCount} orders
              </span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="relative w-14 h-14 shrink-0">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke={isDark ? 'rgba(255,255,255,0.12)' : '#fde68a'}
                    strokeWidth="4.5"
                  />
                  <motion.circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="4.5"
                    strokeDasharray={`${(onlineSharePct / 100) * 87.96} 87.96`}
                    initial={prefersReduced ? false : { strokeDasharray: '0 87.96' }}
                    animate={{ strokeDasharray: `${(onlineSharePct / 100) * 87.96} 87.96` }}
                    transition={{ duration: 0.7 }}
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-gray-900">
                  {onlineSharePct}%
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 flex-1 min-w-0">
                <div
                  className={`p-2 rounded-xl border ${
                    isDark
                      ? 'bg-emerald-500/10 border-emerald-400/25'
                      : 'bg-emerald-50/70 border-emerald-100'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1 text-[10px] font-bold ${
                      isDark ? 'text-emerald-300' : 'text-emerald-800'
                    }`}
                  >
                    <CreditCard className="w-3 h-3 shrink-0" />
                    <span className="truncate">Online ({onlineSharePct}%)</span>
                  </div>
                  <div className="text-xs font-bold text-gray-900 mt-0.5 tabular-nums truncate">
                    {formatPrice(props.paymentSplit.onlineRevenue)}
                  </div>
                </div>
                <div
                  className={`p-2 rounded-xl border ${
                    isDark
                      ? 'bg-amber-400/10 border-amber-400/25'
                      : 'bg-amber-50/70 border-amber-100'
                  }`}
                >
                  <div
                    className={`flex items-center gap-1 text-[10px] font-bold ${
                      isDark ? 'text-amber-300' : 'text-amber-800'
                    }`}
                  >
                    <Banknote className="w-3 h-3 shrink-0" />
                    <span className="truncate">COD ({codSharePct}%)</span>
                  </div>
                  <div className="text-xs font-bold text-gray-900 mt-0.5 tabular-nums truncate">
                    {formatPrice(props.paymentSplit.codRevenue)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4. Orders Table with Inline Status Controls + Operational Side Widgets */}
      <motion.section
        variants={itemVariants}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8 items-start"
      >
        {/* Left 2 Columns: Recent Orders + Store Quick Links */}
        <div className="lg:col-span-2 space-y-6">
          <div
            className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm ${cardSurface}`}
          >
            <div className="flex items-center justify-between gap-3 mb-6 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-base sm:text-lg text-gray-900 truncate">
                    Recent Customer Orders
                  </h3>
                  <p className="text-xs text-gray-500 truncate">
                    {props.canManageOrders
                      ? 'Update fulfillment status inline or open full order details'
                      : 'Live orders across Salem, Tamil Nadu & Pan-India'}
                  </p>
                </div>
              </div>
              <Link
                href="/admin/orders"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-3.5 py-2 rounded-xl transition-colors whitespace-nowrap shrink-0"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {ordersState.length === 0 ? (
              <div className="py-12 text-center text-gray-400">
                <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-30" />
                <p className="font-medium text-sm">No orders yet</p>
                <p className="text-xs text-gray-400">New customer orders will show up here.</p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
                <table className="w-full text-sm text-left">
                  <thead>
                    <tr className="text-xs uppercase font-bold text-gray-400 border-b border-gray-100">
                      <th className="pb-3 font-semibold">Order</th>
                      <th className="pb-3 font-semibold">Customer</th>
                      <th className="pb-3 font-semibold">Amount</th>
                      <th className="pb-3 font-semibold">Payment</th>
                      <th className="pb-3 font-semibold">Status</th>
                      <th className="pb-3 font-semibold text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {ordersState.map((order, idx) => {
                      const isActive = ACTIVE_ORDER_STATUSES.has(order.status)
                      const style = STAGE_STYLES[order.status] || STAGE_STYLES.placed
                      const isUpdating = updatingOrderId === order.id
                      return (
                        <motion.tr
                          key={order.id}
                          initial={prefersReduced ? false : { opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.28, delay: Math.min(0.35, idx * 0.04) }}
                          className="hover:bg-purple-50/40 transition-colors group"
                        >
                          <td className="py-3.5 font-mono text-xs font-bold text-purple-700 whitespace-nowrap pr-3">
                            {order.orderNumber}
                          </td>
                          <td className="py-3.5 pr-3">
                            <div className="font-semibold text-gray-900 text-xs sm:text-sm">
                              {order.customerName}
                            </div>
                            <div className="text-[11px] text-gray-400" suppressHydrationWarning>
                              {new Date(order.createdAtIso).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })}
                            </div>
                          </td>
                          <td className="py-3.5 font-bold text-gray-900 tabular-nums whitespace-nowrap pr-3">
                            {formatPrice(order.total)}
                          </td>
                          <td className="py-3.5 pr-3 whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                                order.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {order.paymentMode} · {order.paymentStatus}
                            </span>
                          </td>
                          <td className="py-3.5 pr-2 whitespace-nowrap">
                            {props.canManageOrders ? (
                              <div className="inline-flex items-center gap-1.5">
                                {isUpdating ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-500" />
                                ) : (
                                  isActive && (
                                    <span
                                      className={`w-1.5 h-1.5 rounded-full ${style.dot} animate-pulse shrink-0`}
                                    />
                                  )
                                )}
                                <select
                                  aria-label={`Change status for order ${order.orderNumber}`}
                                  value={order.status}
                                  disabled={isUpdating}
                                  onChange={(e) => handleInlineOrderStatus(order, e.target.value)}
                                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold border cursor-pointer focus:outline-none focus:ring-2 focus:ring-amber-400/50 ${
                                    isDark ? style.darkPill : style.pill
                                  }`}
                                >
                                  {QUICK_ORDER_STATUSES.map((opt) => (
                                    <option
                                      key={opt.value}
                                      value={opt.value}
                                      className={
                                        isDark ? 'bg-[#1b0718] text-white' : 'bg-white text-gray-900'
                                      }
                                    >
                                      {opt.label}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            ) : (
                              <span
                                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold capitalize border ${
                                  isDark ? style.darkPill : style.pill
                                }`}
                              >
                                {isActive && (
                                  <span
                                    className={`w-1.5 h-1.5 rounded-full ${style.dot} animate-pulse`}
                                  />
                                )}
                                {order.status.replace(/_/g, ' ')}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 text-right">
                            <Link
                              href={`/admin/orders/${order.id}`}
                              className="inline-flex items-center justify-center p-2 rounded-xl text-gray-400 hover:text-purple-700 hover:bg-purple-50 transition-colors"
                              title="View order details"
                            >
                              <ChevronRight className="w-4 h-4" />
                            </Link>
                          </td>
                        </motion.tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Store Quick Links Card */}
          <div className="rounded-3xl bg-gradient-to-br from-[#240418] via-[#4A0D28] to-slate-950 p-5 sm:p-6 text-white shadow-xl shadow-purple-950/20 border border-amber-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                  Store Quick Links
                </span>
              </div>
              <p className="text-xs text-amber-100/80 leading-relaxed">
                Direct access to live saree collections on your customer storefront.
              </p>
            </div>
            <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
              <Link
                href="/sarees"
                target="_blank"
                className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-center border border-white/15 transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                All Sarees ↗
              </Link>
              <Link
                href="/sarees?filter=bestsellers"
                target="_blank"
                className="px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#240418] text-xs font-bold text-center transition-all hover:-translate-y-0.5 whitespace-nowrap"
              >
                Bestsellers ↗
              </Link>
            </div>
          </div>
        </div>

        {/* Side Column: Catalog Mix + Low Stock (+5 Quick Restock) + WhatsApp */}
        <div className="space-y-6">
          {/* Weave Collection & Promo Pulse */}
          <div className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-fuchsia-50 text-fuchsia-700 flex items-center justify-center shrink-0">
                  <Layers className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm sm:text-base text-gray-900 truncate">
                    Weave Collection Mix
                  </h3>
                  <p className="text-[11px] text-gray-500 truncate">Active sarees by collection</p>
                </div>
              </div>
              <Link
                href="/admin/products"
                className="text-xs font-bold text-fuchsia-700 hover:underline whitespace-nowrap shrink-0"
              >
                Catalog
              </Link>
            </div>

            {props.subcategoryMix.length === 0 ? (
              <p className="text-xs text-gray-400 py-4 text-center">No active saree collections yet.</p>
            ) : (
              <div className="space-y-2.5">
                {props.subcategoryMix.slice(0, 5).map((col, idx) => {
                  const maxCol = Math.max(1, props.subcategoryMix[0]?.count || 1)
                  const widthPct = Math.max(12, Math.round((col.count / maxCol) * 100))
                  return (
                    <div key={col.slug}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="font-semibold text-gray-700 truncate pr-2">{col.name}</span>
                        <span className="font-bold text-gray-900 tabular-nums">{col.count}</span>
                      </div>
                      <div
                        className={`h-1.5 rounded-full overflow-hidden ${
                          isDark ? 'bg-white/10' : 'bg-stone-100'
                        }`}
                      >
                        <motion.div
                          initial={prefersReduced ? { width: `${widthPct}%` } : { width: '0%' }}
                          animate={{ width: `${widthPct}%` }}
                          transition={{ duration: 0.6, delay: 0.1 + idx * 0.05 }}
                          className="h-full rounded-full bg-gradient-to-r from-[#4A0D28] via-fuchsia-600 to-amber-400"
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            <Link
              href="/admin/coupons"
              className="mt-4 pt-3.5 border-t border-gray-100 flex items-center justify-between text-xs group"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-gray-600 group-hover:text-amber-500">
                <Tag className="w-3.5 h-3.5 text-amber-500" />
                <span>{props.activeCouponsCount} Active Coupons</span>
              </span>
              <span className="inline-flex items-center gap-1 font-bold text-purple-700">
                <Flame className="w-3.5 h-3.5 text-orange-500" />
                <span>{props.totalCouponUses} uses</span>
              </span>
            </Link>
          </div>

          {/* Low Stock Radar Card with Inline +5 Quick Restock */}
          <div className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm sm:text-base text-gray-900 truncate">
                    Stock Alert Radar
                  </h3>
                  <p className="text-[11px] text-gray-500 truncate">Items needing replenishment</p>
                </div>
              </div>
              <Link
                href="/admin/products"
                className="text-xs font-bold text-amber-600 hover:underline whitespace-nowrap shrink-0"
              >
                Manage
              </Link>
            </div>

            {lowStockState.length === 0 ? (
              <div
                className={`py-6 text-center rounded-2xl border p-4 ${
                  isDark
                    ? 'text-emerald-300 bg-emerald-500/10 border-emerald-400/25'
                    : 'text-emerald-600 bg-emerald-50/50 border-emerald-100'
                }`}
              >
                <CheckCircle2 className="w-8 h-8 mx-auto mb-1 text-emerald-500" />
                <p className="text-xs font-bold">All Inventory Healthy</p>
                <p className="text-[11px] opacity-80">
                  No products are currently under critical stock.
                </p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {lowStockState.map((p) => {
                  const busy = restockingProductId === p.id
                  return (
                    <div
                      key={p.id}
                      className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-gray-50 border border-gray-100 transition-all"
                    >
                      <Link href={`/admin/products/${p.id}/edit`} className="min-w-0 flex-1 group">
                        <p className="text-xs font-bold text-gray-900 truncate group-hover:text-amber-500">
                          {p.title}
                        </p>
                        <p className="text-[10px] text-gray-400 font-mono">{p.sku || 'No SKU'}</p>
                      </Link>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <span
                          className={`text-[11px] font-bold px-2 py-1 rounded-xl whitespace-nowrap ${
                            p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.stock === 0 ? 'Out' : `${p.stock} left`}
                        </span>
                        {props.canManageProducts && (
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleQuickRestock(p)}
                            className="px-2 py-1 rounded-xl bg-[#3D0814] hover:bg-[#5A0E2E] text-amber-200 text-[11px] font-bold transition-colors disabled:opacity-50 whitespace-nowrap"
                            title="Add +5 stock units immediately"
                          >
                            {busy ? <Loader2 className="w-3 h-3 animate-spin" /> : '+5'}
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* WhatsApp Engine Status */}
          <div className={`rounded-3xl backdrop-blur-xl border p-5 sm:p-6 shadow-sm ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-display font-bold text-sm sm:text-base text-gray-900 truncate">
                    WhatsApp Engine
                  </h3>
                  <p className="text-[11px] text-gray-500 truncate">Automated buyer order updates</p>
                </div>
              </div>
              <Link
                href="/admin/whatsapp"
                className="text-xs font-bold text-emerald-600 hover:underline whitespace-nowrap shrink-0"
              >
                Configure
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div
                className={`p-3 rounded-2xl border text-center ${
                  isDark
                    ? 'bg-emerald-500/10 border-emerald-400/25'
                    : 'bg-emerald-50/70 border-emerald-100'
                }`}
              >
                <div
                  className={`text-xl font-display font-bold tabular-nums ${
                    isDark ? 'text-emerald-300' : 'text-emerald-700'
                  }`}
                >
                  {props.waSent}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-0.5">
                  Dispatched
                </div>
              </div>
              <div
                className={`p-3 rounded-2xl border text-center ${
                  isDark ? 'bg-rose-500/10 border-rose-400/25' : 'bg-rose-50/70 border-rose-100'
                }`}
              >
                <div
                  className={`text-xl font-display font-bold tabular-nums ${
                    isDark ? 'text-rose-300' : 'text-rose-700'
                  }`}
                >
                  {props.waFailed}
                </div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-gray-400 mt-0.5">
                  Failed
                </div>
              </div>
            </div>

            <div className="mb-3">
              <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500 mb-1">
                <span>{props.waLiveActive ? 'Delivery Reliability' : 'Test / Simulation Logs'}</span>
                <span className="text-emerald-700 font-bold">
                  {totalWaAttempts > 0 ? `${waSuccessRate}%` : 'No dispatches yet'}
                </span>
              </div>
              <div
                className={`h-1.5 w-full rounded-full overflow-hidden ${
                  isDark ? 'bg-white/10' : 'bg-stone-100'
                }`}
              >
                <motion.div
                  initial={prefersReduced ? { width: `${waSuccessRate}%` } : { width: '0%' }}
                  animate={{ width: `${waSuccessRate}%` }}
                  transition={{ duration: 0.7 }}
                  className={`h-full rounded-full ${
                    props.waLiveActive
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-400'
                      : 'bg-gradient-to-r from-amber-400 to-orange-400'
                  }`}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 text-xs text-gray-500 pt-2.5 border-t border-gray-100">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    props.waLiveActive ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'
                  }`}
                />
                <span className="font-medium text-gray-600">
                  {props.waLiveActive
                    ? 'Meta Cloud API Active'
                    : props.waSimulation
                    ? 'Simulation Mode'
                    : 'API Keys Pending'}
                </span>
              </span>
              <span className="font-mono text-[11px] text-gray-400 whitespace-nowrap">
                {props.waOwnerNumber}
              </span>
            </div>
          </div>
        </div>
      </motion.section>
    </motion.div>
  )
}
