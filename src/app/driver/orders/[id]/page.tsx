import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { parseJSON } from '@/lib/utils'
import DriverStatusUpdater from '@/components/driver/DriverStatusUpdater'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { isOwnerEmail } from '@/lib/adminAuth'
import { verifyDriverToken } from '@/lib/driverAuth'

export default async function DriverOrderPage({ 
  params, 
  searchParams 
}: { 
  params: { id: string }, 
  searchParams: Record<string, string> 
}) {
  // Authorization: Must be authenticated Admin OR hold cryptographically signed physical delivery token
  const session = await getServerSession(authOptions)
  const isAdmin = session?.user && ((session.user as any)?.role === 'admin' || isOwnerEmail(session.user?.email))
  const isAuthorizedDriver = verifyDriverToken(params.id, searchParams?.token)

  if (!isAdmin && !isAuthorizedDriver) {
    notFound()
  }

  const order = await prisma.order.findUnique({
    where: { id: params.id },
  })

  if (!order) notFound()

  const addr = parseJSON<Record<string, string>>(order.shippingAddr as string, {})

  return (
    <div className="min-h-screen bg-gray-100 p-4 font-sans text-gray-900">
      <div className="max-w-md mx-auto bg-white rounded-2xl shadow-xl overflow-hidden mt-4">
        
        {/* Header */}
        <div className="bg-brand-600 p-6 text-white text-center">
          <h1 className="text-xl font-bold mb-1">Driver Delivery Portal</h1>
          <p className="opacity-90 text-sm tracking-wide">ID: {order.orderNumber}</p>
        </div>

        {/* Customer Details */}
        <div className="p-6 border-b border-gray-100">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Customer Details</h2>
          <div className="space-y-3">
            <div>
              <p className="text-xs text-gray-400">Name</p>
              <p className="font-semibold text-lg">{order.customerName}</p>
            </div>
            <div>
              <p className="text-xs text-gray-400">Phone</p>
              <a href={`tel:${order.customerPhone}`} className="font-semibold text-brand-600 text-lg flex items-center gap-2">
                📞 {order.customerPhone}
              </a>
            </div>
            <div>
              <p className="text-xs text-gray-400">Payment</p>
              <p className="font-semibold text-lg">
                {order.paymentMode === 'cod' ? `COD - Collect ₹${order.total}` : 'PREPAID - Do Not Collect Cash'}
              </p>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="p-6 border-b border-gray-100 bg-gray-50">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Delivery Address</h2>
          <p className="font-medium text-lg leading-relaxed">
            {addr.line1}<br/>
            {addr.line2 ? <>{addr.line2}<br/></> : ''}
            {addr.landmark ? <>Near {addr.landmark}<br/></> : ''}
            {addr.city}, {addr.state} - {addr.pincode}
          </p>
          <div className="mt-4">
            <a 
              href={`https://maps.google.com/?q=${encodeURIComponent(`${addr.line1} ${addr.city} ${addr.pincode}`)}`} 
              target="_blank"
              className="inline-flex items-center justify-center w-full bg-black text-white rounded-lg py-3 font-semibold gap-2"
            >
              📍 Open in Google Maps
            </a>
          </div>
        </div>

        {/* Status Updater Component (Client) */}
        <div className="p-6">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Update Status</h2>
          <DriverStatusUpdater orderId={order.id} currentStatus={order.status} token={searchParams?.token || ''} />
        </div>

      </div>
    </div>
  )
}
