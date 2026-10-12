import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import OrderStatusUpdater from '@/components/admin/OrderStatusUpdater'
import PrintLabelDialog from '@/components/admin/PrintLabelDialog'
import { formatPrice, parseJSON } from '@/lib/utils'

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: { items: true, statusHistory: { orderBy: { createdAt: 'asc' } }, whatsappLogs: { orderBy: { createdAt: 'desc' }, take: 10 } },
  })

  if (!order) notFound()

  const addr = parseJSON<Record<string, string>>(order.shippingAddr as string, {})

  return (
    <div className="max-w-4xl">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-bold">Order: {order.orderNumber}</h1>
        <div className="flex items-center gap-3">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${
            order.status === 'delivered' ? 'bg-green-100 text-green-700' :
            order.status === 'placed' ? 'bg-blue-100 text-blue-700' :
            'bg-orange-100 text-orange-700'
          }`}>{order.status.replace(/_/g, ' ').toUpperCase()}</span>
          
          <PrintLabelDialog orderId={order.id} />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="card p-4">
          <h3 className="font-semibold mb-3">Customer Info</h3>
          <p><strong>Name:</strong> {order.customerName}</p>
          <p><strong>Phone:</strong> {order.customerPhone}</p>
          {order.customerEmail && <p><strong>Email:</strong> {order.customerEmail}</p>}
        </div>
        <div className="card p-4">
          <h3 className="font-semibold mb-3">Shipping Address</h3>
          <p>{addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}</p>
          <p>{addr.city}, {addr.state} - {addr.pincode}</p>
          {addr.landmark && <p>Landmark: {addr.landmark}</p>}
        </div>
      </div>

      <div className="card p-4 mb-6">
        <h3 className="font-semibold mb-3">Order Items</h3>
        {order.items.map(item => (
          <div key={item.id} className="flex justify-between py-2 border-b last:border-0 text-sm">
            <span>{item.title} {item.variant ? `(${item.variant})` : ''} × {item.quantity}</span>
            <span className="font-medium">{formatPrice(item.total)}</span>
          </div>
        ))}
        <div className="flex justify-between font-bold mt-2 pt-2 border-t">
          <span>Total</span><span>{formatPrice(order.total)}</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">Payment: {order.paymentMode.toUpperCase()} · {order.paymentStatus}</p>
      </div>

      <OrderStatusUpdater orderId={order.id} currentStatus={order.status} statusHistory={order.statusHistory as any} whatsappLogs={order.whatsappLogs as any} />
    </div>
  )
}
