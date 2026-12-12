'use client'
import { useState, useEffect, Suspense, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import WhatsAppButton from '@/components/ui/WhatsAppButton'
import { Package, CheckCircle, Truck, MapPin, Clock, Loader2, XCircle } from 'lucide-react'

const STATUS_STEPS = [
  { key: 'placed', label: 'Order Placed', icon: CheckCircle, color: 'text-blue-500', bg: 'bg-blue-50' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle, color: 'text-indigo-500', bg: 'bg-indigo-50' },
  { key: 'packed', label: 'Packed', icon: Package, color: 'text-purple-500', bg: 'bg-purple-50' },
  { key: 'shipped', label: 'Shipped', icon: Truck, color: 'text-orange-500', bg: 'bg-orange-50' },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: MapPin, color: 'text-pink-500', bg: 'bg-pink-50' },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle, color: 'text-green-500', bg: 'bg-green-50' },
]

const STATUS_ORDER = ['placed', 'confirmed', 'packed', 'shipped', 'out_for_delivery', 'delivered']

function TrackOrderContent() {
  const queryParams = useSearchParams()
  const initialParamId = queryParams.get('orderId') || ''

  const [orderId, setOrderId] = useState(initialParamId)
  const [phone, setPhone] = useState('')
  const [order, setOrder] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const trackOrderWithId = useCallback(async (idToTrack: string, phoneToTrack?: string) => {
    if (!idToTrack || !idToTrack.trim()) {
      setError('Please enter Order ID')
      return
    }
    if (phoneToTrack && phoneToTrack.trim() && phoneToTrack.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number')
      return
    }
    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        `/api/track?orderId=${encodeURIComponent(idToTrack.trim())}&phone=${encodeURIComponent(phoneToTrack || '')}`,
        { cache: 'no-store' }
      )
      const data = await res.json()
      if (data.error) {
        setError(data.error)
      } else {
        setOrder(data.order)
      }
    } catch {
      setError('Failed to fetch order. Please try again.')
    }
    setLoading(false)
  }, [])

  // Auto-fetch when orderId query param is present on mount or changes
  useEffect(() => {
    const qId = queryParams.get('orderId')
    if (qId && qId.trim()) {
      setOrderId(qId.trim())
      trackOrderWithId(qId.trim())
    }
  }, [queryParams, trackOrderWithId])

  const currentStatusIndex = order ? STATUS_ORDER.indexOf(order.status) : -1

  return (
    <>
      <Header />
      <main className="min-h-[60dvh] bg-gray-50/70 py-4 sm:py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-brand-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Package className="w-8 h-8 text-brand-600" />
            </div>
            <h1 className="font-display text-2xl font-bold text-gray-900">Track Your Order</h1>
            <p className="text-gray-500 mt-1">Enter your Order ID to see real-time status</p>
          </div>
          <div className="card p-6 mb-6">
            <div className="space-y-3">
              <input
                placeholder="Order ID (e.g. DRS-XXXXX-XXXX) *"
                value={orderId}
                onChange={e => setOrderId(e.target.value.toUpperCase())}
                className="input-field"
              />
              <input
                placeholder="Phone Number (optional)"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                className="input-field"
                type="tel"
              />
              <button
                onClick={() => trackOrderWithId(orderId, phone)}
                disabled={loading}
                className="btn-primary w-full flex items-center justify-center gap-2"
              >
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Tracking...</> : 'Track Order'}
              </button>
            </div>
            {error && <p className="text-red-500 text-sm mt-2 text-center">{error}</p>}
          </div>

          {order && (
            <div className="space-y-4">
              <div className="card p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h2 className="font-bold text-lg">{order.orderNumber}</h2>
                    {order.customerName ? (
                      <p className="text-sm text-gray-500">{order.customerName} · {order.customerPhone}</p>
                    ) : (
                      <p className="text-xs text-gray-500">Enter your registered mobile number above to unlock item & recipient details</p>
                    )}
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${ order.status === 'delivered' ? 'bg-green-100 text-green-700' : order.status === 'cancelled' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700' }`}>
                    {order.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </div>
                {order.status === 'cancelled' ? (
                  <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-start gap-3">
                    <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-red-800">Order Cancelled</p>
                      <p className="text-xs text-red-700 mt-0.5">
                        {order.statusHistory?.find((h: any) => h.status === 'cancelled')?.note || 'This order has been cancelled. Contact support if you need assistance.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {STATUS_STEPS.map((step, i) => {
                      const StepIcon = step.icon
                      const isDone = i <= currentStatusIndex
                      const isCurrent = i === currentStatusIndex
                      const history = order.statusHistory?.find((h: any) => h.status === step.key)
                      return (
                        <div key={step.key} className="flex gap-4">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${ isDone ? step.bg : 'bg-gray-100' }`}>
                            <StepIcon className={`w-5 h-5 ${ isDone ? step.color : 'text-gray-300' }`} />
                          </div>
                          <div className="flex-1 pb-4">
                            <div className={`font-medium text-sm ${ isDone ? 'text-gray-900' : 'text-gray-400' }`}>
                              {step.label}
                              {isCurrent && <span className="ml-2 text-xs bg-brand-100 text-brand-700 px-2 py-0.5 rounded-full">Current</span>}
                            </div>
                            {history && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                <Clock className="w-3 h-3 inline mr-1" />
                                {new Date(history.createdAt).toLocaleString('en-IN')}
                                {history.note && ` — ${history.note}`}
                              </div>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
                {order.courierName && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-xl text-sm">
                    <p className="font-medium">Courier: {order.courierName}</p>
                    {order.trackingNumber && <p className="text-gray-600">Tracking: {order.trackingNumber}</p>}
                  </div>
                )}
              </div>
              {!order.redacted && order.items && order.items.length > 0 && (
                <div className="card p-4">
                  <h3 className="font-semibold mb-3">Order Items</h3>
                  {order.items.map((item: any, i: number) => {
                    let variantText = item.variant || ''
                    if (variantText) {
                      try {
                        const parsed = JSON.parse(variantText)
                        if (parsed && typeof parsed === 'object') {
                          variantText = parsed.label || [parsed.color, parsed.packSize, parsed.weight].filter(Boolean).join(' · ') || variantText
                        }
                      } catch {}
                    }
                    return (
                      <div key={i} className="flex justify-between text-sm py-2 border-b last:border-0">
                        <span className="text-gray-700">{item.title} {variantText ? `(${variantText})` : ''} × {item.quantity}</span>
                        <span className="font-medium">₹{item.total}</span>
                      </div>
                    )
                  })}
                  {typeof order.total === 'number' && (
                    <div className="flex justify-between font-bold mt-2"><span>Total</span><span>₹{order.total}</span></div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
      <WhatsAppButton />
    </>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense
      fallback={
        <>
          <Header />
          <main className="min-h-screen bg-gray-50 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-purple-600 border-t-transparent rounded-full animate-spin" />
          </main>
          <Footer />
        </>
      }
    >
      <TrackOrderContent />
    </Suspense>
  )
}
