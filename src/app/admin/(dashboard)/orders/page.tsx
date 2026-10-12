import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
import { Eye } from 'lucide-react'

export default async function AdminOrdersPage({ searchParams }: { searchParams: Record<string, string> }) {
  const status = searchParams.status
  const where: any = {}
  if (status) where.status = status

  const orders = await prisma.order.findMany({
    where,
    include: { items: { select: { title: true, quantity: true } } },
    orderBy: { createdAt: 'desc' },
    take: 50,
  })

  const statuses = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Orders ({orders.length})</h1>
      </div>

      <div className="flex gap-2 mb-4 overflow-x-auto">
        <a href="/admin/orders" className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium ${ !status ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700' }`}>All</a>
        {statuses.map(s => (
          <a key={s} href={`/admin/orders?status=${s}`} className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium capitalize ${ status === s ? 'bg-brand-600 text-white' : 'bg-gray-100 text-gray-700' }`}>
            {s.replace(/_/g, ' ')}
          </a>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="text-left p-4 font-medium text-gray-600">Order ID</th>
                <th className="text-left p-4 font-medium text-gray-600">Customer</th>
                <th className="text-left p-4 font-medium text-gray-600">Items</th>
                <th className="text-left p-4 font-medium text-gray-600">Total</th>
                <th className="text-left p-4 font-medium text-gray-600">Payment</th>
                <th className="text-left p-4 font-medium text-gray-600">Status</th>
                <th className="text-left p-4 font-medium text-gray-600">Date</th>
                <th className="text-left p-4 font-medium text-gray-600">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {orders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50">
                  <td className="p-4 font-mono text-xs text-brand-600">{order.orderNumber}</td>
                  <td className="p-4">
                    <div>{order.customerName}</div>
                    <div className="text-xs text-gray-500">{order.customerPhone}</div>
                  </td>
                  <td className="p-4 text-xs text-gray-600">{order.items.map(i => `${i.title} x${i.quantity}`).join(', ')}</td>
                  <td className="p-4 font-medium">{formatPrice(order.total)}</td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ order.paymentStatus === 'paid' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700' }`}>
                      {order.paymentMode.toUpperCase()} · {order.paymentStatus}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' :
                      order.status === 'placed' ? 'bg-blue-100 text-blue-700' :
                      order.status === 'shipped' ? 'bg-orange-100 text-orange-700' :
                      order.status === 'cancelled' ? 'bg-red-100 text-red-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>{order.status.replace(/_/g, ' ')}</span>
                  </td>
                  <td className="p-4 text-xs text-gray-500">{new Date(order.createdAt).toLocaleDateString('en-IN')}</td>
                  <td className="p-4">
                    <Link href={`/admin/orders/${order.id}`} className="p-1.5 rounded-lg hover:bg-brand-50 inline-flex"><Eye className="w-4 h-4 text-brand-600" /></Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
