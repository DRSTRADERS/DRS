'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2, MessageCircle } from 'lucide-react'

const STATUSES = ['placed', 'packed', 'shipped', 'out_for_delivery', 'delivered', 'cancelled']

interface Props {
  orderId: string
  currentStatus: string
  statusHistory: any[]
  whatsappLogs: any[]
}

export default function OrderStatusUpdater({ orderId, currentStatus, statusHistory, whatsappLogs }: Props) {
  const [status, setStatus] = useState(currentStatus)
  const [note, setNote] = useState('')
  const [courier, setCourier] = useState('')
  const [tracking, setTracking] = useState('')
  const [sendWA, setSendWA] = useState(true)
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const updateStatus = async () => {
    setLoading(true)
    await fetch(`/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, note, courierName: courier, trackingNumber: tracking, sendWhatsApp: sendWA }),
    })
    router.refresh()
    setLoading(false)
  }

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h3 className="font-semibold mb-3">Update Order Status</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
          <select value={status} onChange={e => setStatus(e.target.value)} className="input-field">
            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ').toUpperCase()}</option>)}
          </select>
          <input placeholder="Note (optional)" value={note} onChange={e => setNote(e.target.value)} className="input-field" />
        </div>
        {(status === 'shipped' || status === 'out_for_delivery') && (
          <div className="grid grid-cols-2 gap-3 mb-3">
            <input placeholder="Courier Name" value={courier} onChange={e => setCourier(e.target.value)} className="input-field" />
            <input placeholder="Tracking Number" value={tracking} onChange={e => setTracking(e.target.value)} className="input-field" />
          </div>
        )}
        <div className="flex items-center gap-3 mb-3">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={sendWA} onChange={e => setSendWA(e.target.checked)} />
            <MessageCircle className="w-4 h-4 text-green-500" /> Send WhatsApp notification to customer
          </label>
        </div>
        <button onClick={updateStatus} disabled={loading} className="btn-primary flex items-center gap-2">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : 'Update Status'}
        </button>
      </div>

      <div className="card p-4">
        <h3 className="font-semibold mb-3">Status History</h3>
        {statusHistory.map((h: any, i: number) => (
          <div key={h.id} className="flex gap-3 mb-3">
            <div className="w-2 h-2 rounded-full bg-brand-400 mt-1.5 flex-shrink-0" />
            <div>
              <p className="text-sm font-medium capitalize">{h.status.replace(/_/g, ' ')}</p>
              <p className="text-xs text-gray-500">{new Date(h.createdAt).toLocaleString('en-IN')}</p>
              {h.note && <p className="text-xs text-gray-600">{h.note}</p>}
            </div>
          </div>
        ))}
      </div>

      {whatsappLogs.length > 0 && (
        <div className="card p-4">
          <h3 className="font-semibold mb-3">WhatsApp Logs</h3>
          {whatsappLogs.map((log: any) => (
            <div key={log.id} className="flex items-center justify-between py-1.5 border-b last:border-0 text-sm">
              <span className="capitalize">{log.type} · {log.template}</span>
              <span className={`px-2 py-0.5 rounded-full text-xs ${ log.status === 'sent' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700' }`}>{log.status}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
