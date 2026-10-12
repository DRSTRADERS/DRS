import { prisma } from '@/lib/prisma'
import { formatPrice } from '@/lib/utils'
import { ShoppingBag, Package, TrendingUp, AlertTriangle, MessageCircle } from 'lucide-react'

export default async function AdminDashboard() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const weekAgo = new Date(today)
  weekAgo.setDate(weekAgo.getDate() - 7)
  const monthAgo = new Date(today)
  monthAgo.setDate(monthAgo.getDate() - 30)

  const [todayOrders, weekOrders, monthOrders, totalProducts, lowStockProducts, recentOrders, whatsappStats] = await Promise.all([
    prisma.order.aggregate({ where: { createdAt: { gte: today } }, _sum: { total: true }, _count: true }),
    prisma.order.aggregate({ where: { createdAt: { gte: weekAgo } }, _sum: { total: true }, _count: true }),
    prisma.order.aggregate({ where: { createdAt: { gte: monthAgo } }, _sum: { total: true }, _count: true }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.findMany({ where: { stock: { lte: 5 }, isActive: true }, select: { title: true, stock: true, sku: true }, take: 5 }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: { orderNumber: true, customerName: true, total: true, status: true, paymentMode: true, createdAt: true },
    }),
    prisma.whatsAppLog.groupBy({ by: ['status'], _count: { _all: true } }),
  ])

  const waSent = whatsappStats.find(s => s.status === 'sent')?._count._all || 0
  const waFailed = whatsappStats.find(s => s.status === 'failed')?._count._all || 0

  const stats = [
    { label: "Today's Revenue", value: formatPrice(todayOrders._sum.total || 0), sub: `${todayOrders._count} orders`, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50' },
    { label: 'This Week', value: formatPrice(weekOrders._sum.total || 0), sub: `${weekOrders._count} orders`, icon: ShoppingBag, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'This Month', value: formatPrice(monthOrders._sum.total || 0), sub: `${monthOrders._count} orders`, icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Active Products', value: totalProducts.toString(), sub: `${lowStockProducts.length} low stock`, icon: Package, color: 'text-orange-600', bg: 'bg-orange-50' },
  ]

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map(({ label, value, sub, icon: Icon, color, bg }) => (
          <div key={label} className="card p-4">
            <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center mb-3`}><Icon className={`w-5 h-5 ${color}`} /></div>
            <div className="text-xl font-bold text-gray-900">{value}</div>
            <div className="text-sm text-gray-600">{label}</div>
            <div className="text-xs text-gray-400 mt-0.5">{sub}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 card p-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Recent Orders</h2>
            <a href="/admin/orders" className="text-sm text-brand-600 hover:underline">View All</a>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b">
                <th className="text-left pb-2 text-gray-500 font-medium">Order ID</th>
                <th className="text-left pb-2 text-gray-500 font-medium">Customer</th>
                <th className="text-left pb-2 text-gray-500 font-medium">Amount</th>
                <th className="text-left pb-2 text-gray-500 font-medium">Status</th>
              </tr></thead>
              <tbody className="divide-y">
                {recentOrders.map(order => (
                  <tr key={order.orderNumber} className="hover:bg-gray-50">
                    <td className="py-2 font-mono text-xs text-brand-600">{order.orderNumber}</td>
                    <td className="py-2">{order.customerName}</td>
                    <td className="py-2 font-medium">{formatPrice(order.total)}</td>
                    <td className="py-2">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                        order.status === 'placed' ? 'bg-blue-100 text-blue-700' :
                        order.status === 'shipped' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>{order.status.replace(/_/g, ' ')}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Side panel */}
        <div className="space-y-4">
          {/* Low Stock */}
          {lowStockProducts.length > 0 && (
            <div className="card p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-orange-500" />
                <h3 className="font-semibold text-sm">Low Stock Alert</h3>
              </div>
              {lowStockProducts.map(p => (
                <div key={p.sku} className="flex justify-between text-sm py-1.5 border-b last:border-0">
                  <span className="text-gray-700 line-clamp-1 flex-1">{p.title}</span>
                  <span className={`font-bold ml-2 ${ p.stock === 0 ? 'text-red-600' : 'text-orange-600' }`}>{p.stock} left</span>
                </div>
              ))}
            </div>
          )}

          {/* WhatsApp Stats */}
          <div className="card p-4">
            <div className="flex items-center gap-2 mb-3">
              <MessageCircle className="w-4 h-4 text-green-500" />
              <h3 className="font-semibold text-sm">WhatsApp Notifications</h3>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-green-50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold text-green-600">{waSent}</div>
                <div className="text-xs text-green-700">Sent</div>
              </div>
              <div className="bg-red-50 rounded-lg p-2 text-center">
                <div className="text-lg font-bold text-red-600">{waFailed}</div>
                <div className="text-xs text-red-700">Failed</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
