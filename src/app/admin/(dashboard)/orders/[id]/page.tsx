import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import Image from 'next/image'
import OrderStatusUpdater from '@/components/admin/OrderStatusUpdater'
import PrintLabelDialog from '@/components/admin/PrintLabelDialog'
import { formatPrice, parseJSON, getImageUrl } from '@/lib/utils'
import { 
  ArrowLeft, 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  CreditCard, 
  Package, 
  Truck, 
  ExternalLink,
  MessageCircle,
  FileText
} from 'lucide-react'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminOrderDetailPage({ params }: { params: { id: string } }) {
  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: 'desc' } },
      whatsappLogs: { orderBy: { createdAt: 'desc' }, take: 10 },
    },
  })

  if (!order) notFound()

  const addr = parseJSON<Record<string, string>>(order.shippingAddr as string, {})
  const phoneClean = order.customerPhone.replace(/[^0-9]/g, '')
  const phoneForWA = phoneClean.startsWith('91') ? phoneClean : `91${phoneClean}`

  const itemsList = order.items.map(i => `• ${i.title} (${i.quantity}x) - ₹${i.total}`).join('\n')
  const waOrderMessage = `Hello ${order.customerName}! 🛍️\n\nThank you for shopping with *DRS TRADERS*!\n\n📦 *Order ID:* ${order.orderNumber}\n💰 *Total Amount:* ₹${order.total} (${order.paymentMode.toUpperCase()})\n\n*Ordered Items:*\n${itemsList}\n\n📍 *Shipping Address:*\n${addr.line1 || ''}, ${addr.city || ''}, ${addr.state || ''} - ${addr.pincode || ''}\n\n🔍 *Track Order Live:* https://www.drstraders.in/track-order?orderId=${order.orderNumber}\n\nFor support, reply to this message or call +91 6374966736. We appreciate your business! ✨`

  const waShippedMessage = `Hello ${order.customerName}! 🚚\n\nGreat news! Your DRS TRADERS order *${order.orderNumber}* has been shipped!\n\n📦 *Courier:* ${order.courierName || 'Express Courier Partner'}\n🔢 *Tracking Number:* ${order.trackingNumber || 'Available shortly'}\n🔍 *Track Live:* https://www.drstraders.in/track-order?orderId=${order.orderNumber}\n\nThank you! DRS TRADERS, Salem, Tamil Nadu`

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-16">
      {/* Top Navigation & Status Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/70 backdrop-blur-xl border border-white/80 rounded-3xl p-6 shadow-sm">
        <div className="flex items-center gap-4">
          <Link
            href="/admin/orders"
            className="w-10 h-10 rounded-2xl bg-white hover:bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-700 transition-colors shadow-sm"
            title="Back to Orders List"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono text-xs font-bold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">
                {order.orderNumber}
              </span>
              <span className="text-xs text-gray-400 font-medium">
                · Placed on {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-gray-900">
              Order Details
            </h2>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <span className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-2xl text-xs font-bold capitalize ${
            order.status === 'delivered' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
            order.status === 'shipped' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
            order.status === 'out_for_delivery' ? 'bg-indigo-100 text-indigo-800 border border-indigo-200' :
            order.status === 'packed' ? 'bg-amber-100 text-amber-800 border border-amber-200' :
            order.status === 'placed' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
            order.status === 'cancelled' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
            'bg-gray-100 text-gray-700'
          }`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            {order.status.replace(/_/g, ' ')}
          </span>

          <a
            href={`https://wa.me/${phoneForWA}?text=${encodeURIComponent(order.status === 'shipped' ? waShippedMessage : waOrderMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-sm shadow-emerald-600/20 active:scale-95"
            title="Open WhatsApp with full pre-filled order receipt"
          >
            <MessageCircle className="w-4 h-4" />
            <span>{order.status === 'shipped' ? 'Send WhatsApp Tracking' : 'Send WhatsApp Receipt'}</span>
          </a>

          <PrintLabelDialog orderId={order.id} />
        </div>
      </div>

      {/* Main Grid: Details + Updates */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column: Customer, Address, Items */}
        <div className="lg:col-span-2 space-y-6">
          {/* Customer & Shipping Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {/* Customer Information */}
            <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900">Buyer Information</h3>
                  <p className="text-xs text-gray-400">Customer contact profile</p>
                </div>
              </div>

              <div className="space-y-2.5 text-sm">
                <div>
                  <span className="text-xs font-semibold text-gray-400 block">Full Name</span>
                  <span className="font-bold text-gray-900 text-base">{order.customerName}</span>
                </div>

                <div>
                  <span className="text-xs font-semibold text-gray-400 block">Phone Number</span>
                  <div className="flex items-center gap-2 mt-1">
                    <a
                      href={`tel:${phoneClean}`}
                      className="font-mono font-bold text-purple-700 hover:underline flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      +{phoneClean}
                    </a>
                    <a
                      href={`https://wa.me/${phoneForWA}?text=${encodeURIComponent(waOrderMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
                      title="Open WhatsApp chat with pre-filled order receipt"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                    </a>
                  </div>
                  <div className="pt-1">
                    <a
                      href={`https://wa.me/${phoneForWA}?text=${encodeURIComponent(waOrderMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      1-Tap WhatsApp Receipt
                    </a>
                  </div>
                </div>

                {order.customerEmail && (
                  <div>
                    <span className="text-xs font-semibold text-gray-400 block">Email Address</span>
                    <a
                      href={`mailto:${order.customerEmail}`}
                      className="text-gray-700 hover:text-purple-700 flex items-center gap-1.5 mt-0.5 truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-gray-400" />
                      <span className="truncate">{order.customerEmail}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Delivery Destination */}
            <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
              <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900">Delivery Destination</h3>
                  <p className="text-xs text-gray-400">Shipping courier endpoint</p>
                </div>
              </div>

              <div className="text-xs text-gray-700 leading-relaxed space-y-1">
                <div className="font-bold text-gray-900 text-sm">
                  {addr.name || order.customerName}
                </div>
                <div>{addr.line1}</div>
                {addr.line2 && <div>{addr.line2}</div>}
                {addr.landmark && (
                  <div className="text-purple-700 font-medium">Near {addr.landmark}</div>
                )}
                <div className="font-semibold text-gray-900 pt-1">
                  {addr.city}, {addr.state} — {addr.pincode}
                </div>
                <div className="pt-2">
                  <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-600 font-mono text-[11px] font-bold">
                    India (IN-{addr.state ? addr.state.substring(0, 2).toUpperCase() : 'TN'})
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ordered Products Table */}
          <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-fuchsia-100 text-fuchsia-700 flex items-center justify-center">
                  <Package className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-gray-900">Ordered Products</h3>
                  <p className="text-xs text-gray-400">{order.items.length} unique catalog items</p>
                </div>
              </div>
            </div>

            <div className="divide-y divide-gray-100">
              {order.items.map((item) => (
                <div key={item.id} className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-14 rounded-2xl bg-gray-100 overflow-hidden relative flex-shrink-0 border border-gray-200">
                      {item.image ? (
                        <Image
                          src={getImageUrl(item.image)}
                          alt={item.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-xs font-bold">
                          DRS
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-gray-900 truncate">{item.title}</h4>
                      {item.variant && (() => {
                        let label = item.variant
                        try {
                          const parsed = JSON.parse(item.variant)
                          if (parsed && typeof parsed === 'object') {
                            label = parsed.label || [parsed.color, parsed.packSize, parsed.weight].filter(Boolean).join(' · ') || item.variant
                          }
                        } catch {}
                        return (
                          <span className="inline-block mt-0.5 px-2 py-0.5 rounded-md bg-purple-50 text-purple-700 text-[11px] font-medium">
                            {label}
                          </span>
                        )
                      })()}
                      <div className="text-xs text-gray-400 mt-1">
                        {formatPrice(item.price)} × {item.quantity}
                      </div>
                    </div>
                  </div>

                  <div className="text-right flex-shrink-0">
                    <span className="font-display font-bold text-base text-gray-900">
                      {formatPrice(item.total)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Financial Ledger Breakdown */}
            <div className="pt-4 border-t border-gray-100 space-y-2 text-xs">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span className="font-medium text-gray-900">{formatPrice(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount ({order.couponCode || 'PROMO'})</span>
                  <span>-{formatPrice(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Shipping Fee</span>
                <span className="font-medium text-gray-900">
                  {order.shippingFee === 0 ? 'FREE' : formatPrice(order.shippingFee)}
                </span>
              </div>
              {order.gstAmount > 0 && (
                <div className="flex justify-between text-gray-600">
                  <span>GST (Included)</span>
                  <span className="font-medium text-gray-900">{formatPrice(order.gstAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-gray-900 pt-3 border-t border-gray-200">
                <span className="font-display text-lg">Grand Total</span>
                <span className="font-display text-lg text-purple-900">{formatPrice(order.total)}</span>
              </div>

              <div className="pt-3 flex items-center justify-between">
                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                  order.paymentStatus === 'paid'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}>
                  <CreditCard className="w-3.5 h-3.5 mr-1.5" />
                  {order.paymentMode} · {order.paymentStatus}
                </span>

                {order.courierName && (
                  <span className="text-xs text-gray-500 font-medium flex items-center gap-1">
                    <Truck className="w-3.5 h-3.5 text-blue-600" />
                    {order.courierName}: {order.trackingNumber || 'Pending'}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Order Status Lifecycle Manager & WhatsApp Logs */}
        <div className="space-y-6">
          <OrderStatusUpdater
            orderId={order.id}
            currentStatus={order.status}
            currentCourier={order.courierName || ''}
            currentTracking={order.trackingNumber || ''}
            statusHistory={order.statusHistory as any}
            whatsappLogs={order.whatsappLogs as any}
          />
        </div>
      </div>
    </div>
  )
}
