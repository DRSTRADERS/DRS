import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { SAREE_COLLECTIONS, STORE_PHONE } from '@/lib/constants'
import { getWhatsAppConfig } from '@/lib/whatsapp'
import { resolveServerAdminContext } from '@/lib/adminAuth'
import AnimatedDashboardClient, {
  type DailySeriesPoint,
  type PipelineStage,
  type SubcategoryBreakdown,
} from '@/components/admin/AnimatedDashboardClient'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const PIPELINE_ORDER: Array<{ status: string; label: string }> = [
  { status: 'placed', label: 'Placed / Pending' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'packed', label: 'Packed' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'out_for_delivery', label: 'Out for Delivery' },
  { status: 'delivered', label: 'Delivered' },
  { status: 'cancelled', label: 'Cancelled' },
]

function formatCollectionLabel(slug: string | null): string {
  if (!slug) return 'Signature Sarees'
  const match = SAREE_COLLECTIONS.find((c) => c.slug === slug || c.id === slug)
  if (match) return match.name
  return slug
    .split(/[-_]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export default async function AdminDashboard() {
  const now = new Date()
  const today = new Date(now)
  today.setHours(0, 0, 0, 0)

  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)

  const twoWeeksAgo = new Date(today)
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14)

  const thirteenDaysAgo = new Date(today)
  thirteenDaysAgo.setDate(thirteenDaysAgo.getDate() - 13)

  const monthAgo = new Date(today)
  monthAgo.setDate(monthAgo.getDate() - 30)

  const [
    todayOrders,
    weekOrders,
    prevWeekOrders,
    monthOrders,
    totalOrdersCount,
    activeSareesCount,
    bestsellersCount,
    outOfStockCount,
    lowStockProducts,
    recentOrders,
    whatsappStats,
    ordersLast14Days,
    statusGroups,
    paymentGroups,
    subcategoryGroups,
    couponSummary,
    waConfig,
    waSettingsRows,
    adminCtx,
  ] = await (async () => {
    try {
      return await Promise.all([
        prisma.order.aggregate({ where: { createdAt: { gte: today } }, _sum: { total: true }, _count: true }),
        prisma.order.aggregate({ where: { createdAt: { gte: weekAgo } }, _sum: { total: true }, _count: true }),
        prisma.order.aggregate({
          where: { createdAt: { gte: twoWeeksAgo, lt: weekAgo } },
          _sum: { total: true },
          _count: true,
        }),
        prisma.order.aggregate({ where: { createdAt: { gte: monthAgo } }, _sum: { total: true }, _count: true }),
        prisma.order.count(),
        prisma.product.count({ where: { category: { in: ['clothes', 'saree'] }, isActive: true } }),
        prisma.product.count({
          where: { category: { in: ['clothes', 'saree'] }, isActive: true, isBestseller: true },
        }),
        prisma.product.count({
          where: { category: { in: ['clothes', 'saree'] }, isActive: true, stock: 0 },
        }),
        prisma.product.findMany({
          where: { stock: { lte: 5 }, isActive: true },
          select: { id: true, title: true, stock: true, sku: true, slug: true },
          orderBy: { stock: 'asc' },
          take: 5,
        }),
        prisma.order.findMany({
          take: 8,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNumber: true,
            customerName: true,
            total: true,
            status: true,
            paymentMode: true,
            paymentStatus: true,
            createdAt: true,
          },
        }),
        prisma.whatsAppLog.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.order.findMany({
          where: { createdAt: { gte: thirteenDaysAgo } },
          select: { createdAt: true, total: true },
        }),
        prisma.order.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.order.groupBy({ by: ['paymentMode'], _sum: { total: true }, _count: { _all: true } }),
        prisma.product.groupBy({
          by: ['subcategory'],
          where: { category: { in: ['clothes', 'saree'] }, isActive: true },
          _count: { _all: true },
        }),
        prisma.coupon.aggregate({
          where: { isActive: true },
          _count: { _all: true },
          _sum: { usedCount: true },
        }),
        getWhatsAppConfig(),
        prisma.siteSettings.findMany({
          where: { key: { in: ['whatsapp_owner_number', 'store_whatsapp'] } },
        }),
        resolveServerAdminContext(),
      ])
    } finally {
      await releaseIdlePrisma()
    }
  })()

  // Build continuous 14-day bucket map
  const bucketMap = new Map<string, { revenue: number; orders: number }>()
  for (let i = 13; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    const key = d.toISOString().slice(0, 10)
    bucketMap.set(key, { revenue: 0, orders: 0 })
  }

  for (const row of ordersLast14Days) {
    const key = new Date(row.createdAt).toISOString().slice(0, 10)
    const existing = bucketMap.get(key)
    if (existing) {
      existing.revenue += row.total || 0
      existing.orders += 1
    }
  }

  const dailySeries14: DailySeriesPoint[] = Array.from(bucketMap.entries()).map(([dateKey, agg]) => {
    const parsed = new Date(`${dateKey}T00:00:00.000Z`)
    return {
      dateKey,
      label: parsed.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' }),
      shortDate: parsed.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' }),
      revenue: Math.round(agg.revenue),
      orders: agg.orders,
    }
  })

  const statusMap = new Map(statusGroups.map((s) => [s.status, s._count._all]))
  const pipelineStages: PipelineStage[] = PIPELINE_ORDER.map((stage) => ({
    status: stage.status,
    label: stage.label,
    count: statusMap.get(stage.status) || 0,
  }))

  let onlineRevenue = 0
  let onlineCount = 0
  let codRevenue = 0
  let codCount = 0
  for (const pg of paymentGroups) {
    if (pg.paymentMode === 'cod') {
      codRevenue += pg._sum.total || 0
      codCount += pg._count._all
    } else {
      onlineRevenue += pg._sum.total || 0
      onlineCount += pg._count._all
    }
  }

  const subcategoryMix: SubcategoryBreakdown[] = subcategoryGroups
    .map((g) => ({
      slug: g.subcategory || 'signature',
      name: formatCollectionLabel(g.subcategory),
      count: g._count._all,
    }))
    .sort((a, b) => b.count - a.count)

  const waSent = whatsappStats.find((s) => s.status === 'sent')?._count._all || 0
  const waFailed = whatsappStats.find((s) => s.status === 'failed')?._count._all || 0
  const waSettingsMap = Object.fromEntries(waSettingsRows.map((s) => [s.key, s.value]))
  const rawOwnerNumber =
    waSettingsMap.whatsapp_owner_number ||
    waSettingsMap.store_whatsapp ||
    process.env.OWNER_WHATSAPP ||
    ''
  const ownerDigits = rawOwnerNumber.replace(/[^0-9]/g, '')
  const waOwnerNumber =
    ownerDigits.length === 10
      ? `+91 ${ownerDigits}`
      : ownerDigits.length === 12 && ownerDigits.startsWith('91')
      ? `+91 ${ownerDigits.slice(2)}`
      : rawOwnerNumber.trim() || STORE_PHONE
  const waLiveActive = Boolean(waConfig.isConfigured && !waConfig.isSimulation)

  return (
    <AnimatedDashboardClient
      todayRevenue={todayOrders._sum.total || 0}
      todayOrderCount={todayOrders._count}
      weekRevenue={weekOrders._sum.total || 0}
      weekOrderCount={weekOrders._count}
      prevWeekRevenue={prevWeekOrders._sum.total || 0}
      monthRevenue={monthOrders._sum.total || 0}
      monthOrderCount={monthOrders._count}
      totalOrdersCount={totalOrdersCount}
      activeProductsCount={activeSareesCount}
      bestsellersCount={bestsellersCount}
      outOfStockCount={outOfStockCount}
      activeCouponsCount={couponSummary._count._all || 0}
      totalCouponUses={couponSummary._sum.usedCount || 0}
      waSent={waSent}
      waFailed={waFailed}
      waLiveActive={waLiveActive}
      waSimulation={waConfig.isSimulation}
      waOwnerNumber={waOwnerNumber}
      canManageOrders={adminCtx.role !== 'worker' || adminCtx.permissions.includes('orders')}
      canManageProducts={adminCtx.role !== 'worker' || adminCtx.permissions.includes('products')}
      dailySeries14={dailySeries14}
      pipelineStages={pipelineStages}
      paymentSplit={{
        onlineRevenue,
        onlineCount,
        codRevenue,
        codCount,
      }}
      subcategoryMix={subcategoryMix}
      recentOrders={recentOrders.map((o) => ({
        id: o.id,
        orderNumber: o.orderNumber,
        customerName: o.customerName,
        total: o.total,
        status: o.status,
        paymentMode: o.paymentMode,
        paymentStatus: o.paymentStatus,
        createdAtIso: o.createdAt.toISOString(),
      }))}
      lowStockProducts={lowStockProducts}
      serverTimestampIso={now.toISOString()}
    />
  )
}
