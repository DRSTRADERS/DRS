'use client'

import { useState } from 'react'
import { Printer, X } from 'lucide-react'

export default function PrintLabelDialog({ orderId }: { orderId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [weight, setWeight] = useState('')
  const [size, setSize] = useState('')
  const [sender, setSender] = useState('DRS Traders\nCoimbatore, Tamil Nadu\nPh: 916374966736')

  const handlePrint = () => {
    const params = new URLSearchParams()
    if (weight) params.append('weight', weight)
    if (size) params.append('size', size)
    if (sender) params.append('sender', sender)
    
    const url = `/admin/orders/${orderId}/label?${params.toString()}`
    window.open(url, '_blank')
    setIsOpen(false)
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="btn-primary flex items-center gap-2 text-sm py-1.5 px-4"
      >
        <Printer className="w-4 h-4" />
        Print Label
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-md shadow-xl overflow-hidden animate-scale-in">
            <div className="flex justify-between items-center p-4 border-b">
              <h3 className="font-bold text-lg">Label Settings</h3>
              <button onClick={() => setIsOpen(false)} className="p-1 text-gray-500 hover:text-gray-900 rounded-lg hover:bg-gray-100">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Package Weight (kg)</label>
                <input 
                  type="text" 
                  value={weight} 
                  onChange={e => setWeight(e.target.value)} 
                  placeholder="e.g. 1.5" 
                  className="input-field"
                />
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Package Dimensions / Size</label>
                <input 
                  type="text" 
                  value={size} 
                  onChange={e => setSize(e.target.value)} 
                  placeholder="e.g. 10x10x10 cm or Medium Box" 
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Return Address</label>
                <textarea 
                  value={sender} 
                  onChange={e => setSender(e.target.value)} 
                  rows={4}
                  className="input-field"
                />
              </div>
            </div>

            <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
              <button onClick={() => setIsOpen(false)} className="px-4 py-2 font-medium text-gray-700 hover:bg-gray-200 rounded-lg transition-colors">
                Cancel
              </button>
              <button onClick={handlePrint} className="btn-primary flex items-center gap-2">
                <Printer className="w-4 h-4" />
                Generate & Print
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
