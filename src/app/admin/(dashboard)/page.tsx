import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'
import Link from 'next/link'
import { 
  ShoppingBag, 
  Package, 
  TrendingUp, 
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
  FileSpreadsheet
} from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminDashboard() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const monthAgo = new Date(today)
  monthAgo.setDate(monthAgo.getDate() - 30)

  const [
    todayOrders, 
    weekOrders, 
    monthOrders, 
    totalProducts, 
    lowStockProducts, 
    recentOrders, 
    whatsappStats,
    clothesCount,
    coconutCount
  ] = await (async () => {
    try {
      return await Promise.all([
        prisma.order.aggregate({ where: { createdAt: { gte: today } }, _sum: { total: true }, _count: true }),
        prisma.order.aggregate({ where: { createdAt: { gte: weekAgo } }, _sum: { total: true }, _count: true }),
        prisma.order.aggregate({ where: { createdAt: { gte: monthAgo } }, _sum: { total: true }, _count: true }),
        prisma.product.count({ where: { isActive: true } }),
        prisma.product.findMany({ where: { stock: { lte: 5 }, isActive: true }, select: { id: true, title: true, stock: true, sku: true, slug: true }, take: 5 }),
        prisma.order.findMany({
          take: 8,
          orderBy: { createdAt: 'desc' },
          select: { id: true, orderNumber: true, customerName: true, total: true, status: true, paymentMode: true, paymentStatus: true, createdAt: true },
        }),
        prisma.whatsAppLog.groupBy({ by: ['status'], _count: { _all: true } }),
        prisma.product.count({ where: { category: { in: ['clothes', 'saree'] }, isActive: true } }),
        prisma.product.count({ where: { category: { in: ['coconut_products', 'cocopeat'] }, isActive: true } }),
      ])
    } finally {
      await releaseIdlePrisma()
    }
  })()

  const waSent = whatsappStats.find(s => s.status === 'sent')?._count._all || 0
  const waFailed = whatsappStats.find(s => s.status === 'failed')?._count._all || 0

  const kpis = [
    {
      title: "Today's Revenue",
      value: formatPrice(todayOrders._sum.total || 0),
      subtitle: `${todayOrders._count} orders today`,
      icon: TrendingUp,
      gradient: 'from-emerald-500/10 via-teal-500/5 to-transparent',
      iconBg: 'bg-emerald-500 text-white shadow-emerald-500/30',
      badge: '+ Live',
      badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200'
    },
    {
      title: '7-Day Volume',
      value: formatPrice(weekOrders._sum.total || 0),
      subtitle: `${weekOrders._count} orders this week`,
      icon: ShoppingBag,
      gradient: 'from-blue-500/10 via-indigo-500/5 to-transparent',
      iconBg: 'bg-blue-600 text-white shadow-blue-500/30',
      badge: 'Weekly',
      badgeClass: 'bg-blue-100 text-blue-800 border-blue-200'
    },
    {
      title: 'Monthly Volume',
      value: formatPrice(monthOrders._sum.total || 0),
      subtitle: `${monthOrders._count} orders last 30 days`,
      icon: Sparkles,
      gradient: 'from-purple-500/10 via-fuchsia-500/5 to-transparent',
      iconBg: 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-fuchsia-500/30',
      badge: '30 Days',
      badgeClass: 'bg-purple-100 text-purple-800 border-purple-200'
    },
    {
      title: 'Saree Catalog',
      value: clothesCount.toString(),
      subtitle: `${clothesCount} active sarees listed`,
      icon: Package,
      gradient: 'from-amber-500/10 via-orange-500/5 to-transparent',
      iconBg: 'bg-amber-500 text-white shadow-amber-500/30',
      badge: `${lowStockProducts.length} Low`,
      badgeClass: lowStockProducts.length > 0 ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-emerald-100 text-emerald-800 border-emerald-200'
    },
  ]

  return (
    <div className="space-y-8">
      {/* Top Welcome & Quick Actions Banner */}
      <div className="relative overflow-hidden rounded-3xl saree-gradient p-6 sm:p-8 text-white shadow-xl shadow-fuchsia-600/15">
        <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md border border-white/25 text-xs font-semibold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>DRS TRADERS Executive Dashboard</span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
              Salem Business Control Center
            </h2>
            <p className="text-white/80 text-sm mt-1 max-w-xl">
              Track customer demand, monitor orders, manage saree weaves &amp; inventory, and deploy updates in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <Link
              href="/admin/products/new"
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white text-gray-900 font-bold text-sm shadow-lg hover:bg-gray-50 transition-all hover:scale-105 active:scale-95"
            >
              <Plus className="w-4 h-4 text-pink-600" />
              <span>Add New Product</span>
            </Link>
            <Link
              href="/admin/orders"
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm backdrop-blur-md border border-white/30 transition-all"
            >
              <span>View All Orders</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <Link
              href="/admin/gst-reports"
              className="flex items-center justify-center gap-2 px-5 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm shadow-lg transition-all hover:scale-105 active:scale-95"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>GSTR-1 / 3B Reports</span>
            </Link>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {kpis.map(({ title, value, subtitle, icon: Icon, gradient, iconBg, badge, badgeClass }) => (
          <div
            key={title}
            className={`relative overflow-hidden rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 shadow-sm shadow-purple-950/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group`}
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${gradient} pointer-events-none opacity-80`} />
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-2xl ${iconBg} shadow-md flex items-center justify-center transition-transform group-hover:scale-110 duration-300`}>
                  <Icon className="w-6 h-6" />
                </div>
                <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${badgeClass}`}>
                  {badge}
                </span>
              </div>
              <div className="text-2xl sm:text-3xl font-display font-bold text-gray-900 tracking-tight mb-1">
                {value}
              </div>
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-0.5">{title}</div>
              <div className="text-xs text-gray-400 font-medium">{subtitle}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Content: Orders + Side Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
        {/* Recent Orders Card */}
        <div className="lg:col-span-2 rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-lg text-gray-900">Recent Customer Orders</h3>
                <p className="text-xs text-gray-500">Real-time incoming orders from across India</p>
              </div>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-purple-700 hover:text-purple-900 bg-purple-50 hover:bg-purple-100 px-3.5 py-2 rounded-xl transition-colors"
            >
              <span>View All</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <div className="py-12 text-center text-gray-400">
              <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="font-medium text-sm">No orders yet</p>
              <p className="text-xs text-gray-400">New customer orders will show up here.</p>
            </div>
          ) : (
            <div className="overflow-x-auto -mx-6 px-6">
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
                  {recentOrders.map((order) => (
                    <tr key={order.id} className="hover:bg-purple-50/30 transition-colors group">
                      <td className="py-3.5 font-mono text-xs font-bold text-purple-700">
                        {order.orderNumber}
                      </td>
                      <td className="py-3.5">
                        <div className="font-semibold text-gray-900 text-xs sm:text-sm">{order.customerName}</div>
                        <div className="text-[11px] text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}</div>
                      </td>
                      <td className="py-3.5 font-bold text-gray-900">
                        {formatPrice(order.total)}
                      </td>
                      <td className="py-3.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}>
                          {order.paymentMode} · {order.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3.5">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold capitalize ${
                          order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                          order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                          order.status === 'placed' ? 'bg-purple-100 text-purple-800' :
                          order.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {order.status.replace(/_/g, ' ')}
                        </span>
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
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Side Panel: Inventory Alerts & Operations */}
        <div className="space-y-6">
          {/* Low Stock Radar Card */}
          <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                  <AlertTriangle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900">Stock Alert Radar</h3>
                  <p className="text-[11px] text-gray-500">Items needing replenishment</p>
                </div>
              </div>
              <Link href="/admin/products" className="text-xs font-bold text-amber-600 hover:underline">
                Manage
              </Link>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="py-6 text-center text-emerald-600 bg-emerald-50/50 rounded-2xl border border-emerald-100 p-4">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-1 text-emerald-500" />
                <p className="text-xs font-bold">All Inventory Healthy</p>
                <p className="text-[11px] text-emerald-600/80">No products are currently under critical stock.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.map((p) => (
                  <Link
                    key={p.id}
                    href={`/admin/products/${p.id}/edit`}
                    className="flex items-center justify-between p-3 rounded-2xl bg-gray-50 hover:bg-amber-50/60 border border-gray-100 hover:border-amber-200 transition-all group"
                  >
                    <div className="min-w-0 pr-3">
                      <p className="text-xs font-bold text-gray-900 truncate group-hover:text-amber-900">{p.title}</p>
                      <p className="text-[10px] text-gray-400 font-mono">{p.sku || 'No SKU'}</p>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-xl flex-shrink-0 ${
                      p.stock === 0 ? 'bg-rose-100 text-rose-700' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {p.stock === 0 ? 'Out of Stock' : `${p.stock} units`}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* WhatsApp Engine Status */}
          <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <MessageCircle className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900">WhatsApp Engine</h3>
                  <p className="text-[11px] text-gray-500">Automated buyer order updates</p>
                </div>
              </div>
              <Link href="/admin/whatsapp" className="text-xs font-bold text-emerald-600 hover:underline">
                Configure
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
                <div className="text-xl font-display font-bold text-emerald-700">{waSent}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-800/70 mt-0.5">Dispatched</div>
              </div>
              <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100 text-center">
                <div className="text-xl font-display font-bold text-rose-700">{waFailed}</div>
                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-800/70 mt-0.5">Failed</div>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-gray-500 pt-2 border-t border-gray-100">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Cloud API Active
              </span>
              <span className="font-mono text-[11px] text-gray-400">+91 6374966736</span>
            </div>
          </div>

          {/* Quick Shortcuts */}
          <div className="rounded-3xl bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-950 p-6 text-white shadow-xl shadow-purple-950/20">
            <div className="flex items-center gap-2 mb-2">
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              <span className="text-xs font-bold uppercase tracking-wider text-purple-200">Store Quick Links</span>
            </div>
            <p className="text-xs text-gray-300 leading-relaxed mb-4">
              Direct access to live saree collections on your customer storefront.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <Link
                href="/sarees"
                target="_blank"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-center border border-white/10 transition-colors"
              >
                ✨ All Sarees ↗
              </Link>
              <Link
                href="/sarees?filter=bestsellers"
                target="_blank"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-center border border-white/10 transition-colors"
              >
                👑 Bestsellers ↗
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
