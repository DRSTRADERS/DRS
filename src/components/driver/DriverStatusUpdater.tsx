'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'

export default function DriverStatusUpdater({ orderId, currentStatus, token }: { orderId: string, currentStatus: string, token?: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState(currentStatus)
  const [note, setNote] = useState('')

  const handleUpdate = async (newStatus: string) => {
    if (!confirm(`Are you sure you want to mark this package as ${newStatus.replace(/_/g, ' ').toUpperCase()}?`)) return
    
    setLoading(true)
    try {
      const res = await fetch(`/api/driver/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          ...(token ? { 'x-driver-token': token } : {}),
        },
        body: JSON.stringify({ status: newStatus, note, token }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to update status')
      }
      setStatus(newStatus)
      alert('Status successfully updated!')
      router.refresh()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="p-4 rounded-lg border text-center font-bold uppercase tracking-wider mb-6">
        Current: <span className={
          status === 'delivered' ? 'text-green-600' :
          status === 'out_for_delivery' ? 'text-orange-600' : 'text-blue-600'
        }>{status.replace(/_/g, ' ')}</span>
      </div>

      <textarea 
        value={note}
        onChange={e => setNote(e.target.value)}
        placeholder="Optional note (e.g. left with neighbor)"
        className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-brand-500 outline-none"
        rows={2}
      />

      <div className="grid grid-cols-1 gap-3 mt-4">
        <button 
          disabled={loading || status === 'shipped'} 
          onClick={() => handleUpdate('shipped')}
          className={`py-3 rounded-lg font-bold text-white transition-all ${status === 'shipped' ? 'bg-gray-400' : 'bg-blue-500 active:scale-95'}`}
        >
          📦 Mark as Shipped
        </button>
        <button 
          disabled={loading || status === 'out_for_delivery'} 
          onClick={() => handleUpdate('out_for_delivery')}
          className={`py-3 rounded-lg font-bold text-white transition-all ${status === 'out_for_delivery' ? 'bg-gray-400' : 'bg-orange-500 active:scale-95'}`}
        >
          🚚 Mark Out for Delivery
        </button>
        <button 
          disabled={loading || status === 'delivered'} 
          onClick={() => handleUpdate('delivered')}
          className={`py-3 rounded-lg font-bold text-white transition-all ${status === 'delivered' ? 'bg-gray-400' : 'bg-green-600 active:scale-95'}`}
        >
          ✅ Mark as Delivered
        </button>
      </div>
    </div>
  )
}
