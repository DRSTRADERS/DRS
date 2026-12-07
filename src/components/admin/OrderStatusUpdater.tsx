'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { 
  Loader2, 
  MessageCircle, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Package, 
  Send, 
  AlertCircle,
  History
} from 'lucide-react'

const STATUSES = [
  { value: 'placed', label: 'Placed / Received' },
  { value: 'packed', label: 'Packed & Ready' },
  { value: 'shipped', label: 'Shipped with Courier' },
  { value: 'out_for_delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered to Customer' },
  { value: 'cancelled', label: 'Cancelled' },
]

interface Props {
  orderId: string
  currentStatus: string
  currentCourier?: string
  currentTracking?: string
  statusHistory: any[]
  whatsappLogs: any[]
}

export default function OrderStatusUpdater({
  orderId,
  currentStatus,
  currentCourier = '',
  currentTracking = '',
  statusHistory,
  whatsappLogs,
}: Props) {
  const [status, setStatus] = useState(currentStatus)
  const [note, setNote] = useState('')
  const [courier, setCourier] = useState(currentCourier)
  const [tracking, setTracking] = useState(currentTracking)
  const [sendWA, setSendWA] = useState(true)
  const [loading, setLoading] = useState(false)
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const router = useRouter()

  const updateStatus = async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          note,
          courierName: courier,
          trackingNumber: tracking,
          sendWhatsApp: sendWA,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.error || 'Could not update shipping fulfillment. Please try again.',
        })
        return
      }
      setFeedback({
        type: 'success',
        text: `Updated to "${status.replace(/_/g, ' ')}" — Customer dashboard & tracking synced.`,
      })
      setNote('')
      router.refresh()
    } catch (e) {
      console.error(e)
      setFeedback({
        type: 'error',
        text: 'Network error while updating fulfillment. Please retry.',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Update Card */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
        <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-bold text-base text-gray-900">Fulfillment Lifecycle</h3>
            <p className="text-xs text-gray-400">Update order milestone & notify buyer</p>
          </div>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">Target Milestone Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm font-semibold transition-all bg-white"
            >
              {STATUSES.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-gray-700 mb-1.5 block">Milestone Note (Optional)</label>
            <input
              placeholder="e.g. Handed over to Delhivery Salem Hub"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white"
            />
          </div>

          {(status === 'shipped' || status === 'out_for_delivery') && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">Courier Partner</label>
                <input
                  placeholder="e.g. Delhivery, DTDC, India Post"
                  value={courier}
                  onChange={(e) => setCourier(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 block">AWB / Tracking Number</label>
                <input
                  placeholder="e.g. 59311179446762"
                  value={tracking}
                  onChange={(e) => setTracking(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm font-mono transition-all bg-white"
                />
              </div>
            </div>
          )}

          <div className="pt-2">
            <label className="flex items-center gap-2.5 text-xs font-semibold text-gray-700 cursor-pointer p-2.5 rounded-2xl bg-emerald-50/60 border border-emerald-100 hover:bg-emerald-50 transition-colors">
              <input
                type="checkbox"
                checked={sendWA}
                onChange={(e) => setSendWA(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500"
              />
              <MessageCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Send automatic WhatsApp alert to buyer phone</span>
            </label>
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-2xl px-4 py-3 text-xs font-semibold flex items-start gap-2 border ${
                feedback.type === 'success'
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-rose-50 text-rose-800 border-rose-200'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            onClick={updateStatus}
            disabled={loading}
            className="w-full mt-2 flex items-center justify-center gap-2 py-3 rounded-2xl saree-gradient text-white font-bold text-sm shadow-md shadow-fuchsia-600/20 hover:shadow-lg hover:shadow-fuchsia-600/30 transition-all hover:-translate-y-0.5 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Order...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-4 h-4" />
                <span>Apply Milestone Update</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Status History Timeline */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <History className="w-4 h-4 text-purple-700" />
          <h3 className="font-display font-bold text-base text-gray-900">Journey History</h3>
        </div>

        <div className="space-y-4 relative before:absolute before:left-3.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-purple-100">
          {statusHistory.map((h: any) => (
            <div key={h.id} className="relative flex items-start gap-4">
              <div className="w-7 h-7 rounded-full bg-white border-2 border-purple-600 flex items-center justify-center flex-shrink-0 z-10 shadow-sm">
                <div className="w-2 h-2 rounded-full bg-purple-600" />
              </div>
              <div className="min-w-0 flex-1 bg-gray-50/70 rounded-2xl p-3 border border-gray-100">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-gray-900 capitalize">
                    {h.status.replace(/_/g, ' ')}
                  </p>
                  <p className="text-[10px] text-gray-400">
                    {new Date(h.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
                {h.note && (
                  <p className="text-xs text-gray-600 mt-1 leading-relaxed">{h.note}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* WhatsApp Logs for this order */}
      {whatsappLogs.length > 0 && (
        <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-6 shadow-sm shadow-purple-950/5 space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
            <MessageCircle className="w-4 h-4 text-emerald-600" />
            <h3 className="font-display font-bold text-base text-gray-900">WhatsApp Dispatch Logs</h3>
          </div>

          <div className="divide-y divide-gray-100">
            {whatsappLogs.map((log: any) => (
              <div key={log.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-gray-800 capitalize">{log.type}</span>
                  <span className="text-gray-400 font-mono ml-1.5">({log.template})</span>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                  log.status === 'sent'
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-rose-100 text-rose-800'
                }`}>
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
