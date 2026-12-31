import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Eye, ShoppingBag, Truck, CheckCircle2, Clock, XCircle, ChevronRight } from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminOrdersPage({ searchParams }: { searchParams: Record<string, string> }) {
  const status = searchParams.status
  const where: any = {}
  if (status) where.status = status

  const [orders, totalOrders, deliveredCount, placedCount, shippedCount] = await (async () => {
    try {
      return await Promise.all([
        prisma.order.findMany({
          where,
          include: { items: { select: { title: true, quantity: true } } },
          orderBy: { createdAt: 'desc' },
          take: 100,
        }),
        prisma.order.count(),
        prisma.order.count({ where: { status: 'delivered' } }),
        prisma.order.count({ where: { status: 'placed' } }),
        prisma.order.count({ where: { status: 'shipped' } }),
      ])
    } finally {
      await releaseIdlePrisma()
    }
  })()

  const statuses = [
    { label: 'All Orders', value: '' },
    { label: 'Pending / Placed', value: 'placed' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Packed', value: 'packed' },
    { label: 'Shipped', value: 'shipped' },
    { label: 'Out for Delivery', value: 'out_for_delivery' },
    { label: 'Delivered', value: 'delivered' },
    { label: 'Cancelled', value: 'cancelled' },
  ]

  return (
    <div className="space-y-6">
      {/* Header and Quick Stats */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-700 bg-purple-100/70 px-2.5 py-0.5 rounded-full">
              Fulfillment & Dispatch
            </span>
            <span className="text-xs text-gray-500 font-medium">({totalOrders} total recorded)</span>
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
            Customer Orders
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3.5 py-1.5 rounded-2xl bg-blue-50 border border-blue-200/60 text-blue-700 text-xs font-bold flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            <span>{placedCount} New</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-2xl bg-amber-50 border border-amber-200/60 text-amber-700 text-xs font-bold flex items-center gap-1.5">
            <Truck className="w-3.5 h-3.5" />
            <span>{shippedCount} In Transit</span>
          </div>
          <div className="px-3.5 py-1.5 rounded-2xl bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{deliveredCount} Delivered</span>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 bg-white/70 backdrop-blur-xl p-2.5 rounded-3xl border border-white/80 shadow-sm shadow-purple-950/5" style={{ scrollbarWidth: 'none' }}>
        {statuses.map((s) => {
          const isSelected = (status || '') === s.value
          return (
            <Link
              key={s.value}
              href={s.value ? `/admin/orders?status=${s.value}` : '/admin/orders'}
              className={`flex-shrink-0 px-4 py-2 rounded-2xl text-xs sm:text-sm font-semibold transition-all duration-200 ${
                isSelected
                  ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/20'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100/70'
              }`}
            >
              {s.label}
            </Link>
          )
        })}
      </div>

      {/* Orders Table Container */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 shadow-xl shadow-purple-950/5 overflow-hidden">
        {orders.length === 0 ? (
          <div className="py-20 text-center px-4">
            <div className="w-16 h-16 rounded-3xl bg-purple-50 text-purple-600 flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-8 h-8 opacity-60" />
            </div>
            <h3 className="font-display font-bold text-lg text-gray-900 mb-1">No orders found</h3>
            <p className="text-sm text-gray-500 max-w-sm mx-auto">
              {status ? `No customer orders matching status "${status.replace(/_/g, ' ')}".` : 'No orders have been placed yet.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="bg-purple-50/40 text-xs font-bold text-gray-400 uppercase tracking-wider border-b border-gray-100">
                  <th className="p-4 sm:p-5 font-semibold">Order ID</th>
                  <th className="p-4 sm:p-5 font-semibold">Customer</th>
                  <th className="p-4 sm:p-5 font-semibold">Items</th>
                  <th className="p-4 sm:p-5 font-semibold">Total</th>
                  <th className="p-4 sm:p-5 font-semibold">Payment</th>
                  <th className="p-4 sm:p-5 font-semibold">Fulfillment</th>
                  <th className="p-4 sm:p-5 font-semibold">Date</th>
                  <th className="p-4 sm:p-5 font-semibold text-right">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => (
                  <tr key={order.id} className="hover:bg-purple-50/20 transition-colors group">
                    <td className="p-4 sm:p-5 font-mono text-xs font-bold text-purple-700 whitespace-nowrap">
                      {order.orderNumber}
                    </td>

                    <td className="p-4 sm:p-5">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 to-amber-500 flex items-center justify-center text-white font-bold text-xs shadow-sm flex-shrink-0">
                          {order.customerName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div className="font-semibold text-gray-900 text-sm leading-tight">{order.customerName}</div>
                          <div className="text-xs text-gray-400 font-mono mt-0.5">{order.customerPhone}</div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 sm:p-5 text-xs text-gray-600 max-w-xs">
                      <div className="line-clamp-2">
                        {order.items.map((i, idx) => (
                          <span key={idx}>
                            {i.title} <strong className="text-gray-900 font-bold">×{i.quantity}</strong>
                            {idx < order.items.length - 1 ? ', ' : ''}
                          </span>
                        ))}
                      </div>
                    </td>

                    <td className="p-4 sm:p-5 font-display font-bold text-base text-gray-900">
                      {formatPrice(order.total)}
                    </td>

                    <td className="p-4 sm:p-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        order.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}>
                        {order.paymentMode} · {order.paymentStatus}
                      </span>
                    </td>

                    <td className="p-4 sm:p-5">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold capitalize ${
                        order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800' :
                        order.status === 'shipped' ? 'bg-blue-100 text-blue-800' :
                        order.status === 'out_for_delivery' ? 'bg-indigo-100 text-indigo-800' :
                        order.status === 'packed' ? 'bg-amber-100 text-amber-800' :
                        order.status === 'placed' ? 'bg-purple-100 text-purple-800' :
                        order.status === 'cancelled' ? 'bg-rose-100 text-rose-800' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </td>

                    <td className="p-4 sm:p-5 text-xs text-gray-400 font-medium">
                      {new Date(order.createdAt).toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>

                    <td className="p-4 sm:p-5 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-purple-700 hover:text-white bg-purple-50 hover:bg-purple-600 transition-all shadow-sm whitespace-nowrap shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Manage</span>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
