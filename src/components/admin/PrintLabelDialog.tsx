'use client'

import { useState } from 'react'
import { Printer, X, Package, MapPin, Scale } from 'lucide-react'

export default function PrintLabelDialog({ orderId }: { orderId: string }) {
  const [isOpen, setIsOpen] = useState(false)
  const [weight, setWeight] = useState('')
  const [size, setSize] = useState('')
  const [sender, setSender] = useState(
    'DRS TRADERS, 8/166, Unnamed Road,, Salem, Tamil Nadu,\n636306, Puduppalayam, mariyamman temple,\nEDAPPADI - 636306\nPh: +91 6374966736'
  )

  const handlePrint = () => {
    const params = new URLSearchParams()
    if (weight) params.append('weight', weight)
    if (size) params.append('size', size)
    if (sender) params.append('sender', sender)
    
    const url = `/admin/orders/${orderId}/label?${params.toString()}`
    const opened = window.open(url, '_blank')
    if (!opened) {
      window.location.href = url
    }
    setIsOpen(false)
  }

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-white hover:bg-gray-50 text-gray-800 text-xs font-bold border border-gray-200 shadow-sm transition-all hover:shadow hover:-translate-y-0.5"
      >
        <Printer className="w-3.5 h-3.5 text-purple-600" />
        <span>Print Dispatch Label</span>
      </button>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md animate-fadeIn">
          <div className="bg-white/95 backdrop-blur-2xl rounded-3xl w-full max-w-lg shadow-2xl border border-white/60 overflow-hidden animate-scale-in">
            {/* Modal Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-100 bg-purple-50/30">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                  <Printer className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-gray-900">Courier Shipping Label</h3>
                  <p className="text-xs text-gray-400">Configure Delhivery & GST Tax Invoice parameters</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)} 
                className="p-2 text-gray-400 hover:text-gray-900 rounded-xl hover:bg-gray-100 transition-colors"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            {/* Modal Body */}
            <div className="p-6 space-y-4">
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Scale className="w-3.5 h-3.5 text-purple-600" />
                  Package Dead Weight (kg)
                </label>
                <input 
                  type="text" 
                  value={weight} 
                  onChange={e => setWeight(e.target.value)} 
                  placeholder="e.g. 0.85" 
                  className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm font-mono transition-all bg-white"
                />
              </div>
              
              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-purple-600" />
                  Package Dimensions / Box Size
                </label>
                <input 
                  type="text" 
                  value={size} 
                  onChange={e => setSize(e.target.value)} 
                  placeholder="e.g. 25x20x5 cm or Standard Saree Box" 
                  className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-sm transition-all bg-white"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-purple-600" />
                  Registered Return Origin Address
                </label>
                <textarea 
                  value={sender} 
                  onChange={e => setSender(e.target.value)} 
                  rows={4}
                  className="w-full px-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 text-xs transition-all bg-white leading-relaxed"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-6 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
              <button 
                onClick={() => setIsOpen(false)} 
                className="px-5 py-2.5 text-xs font-bold text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-2xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handlePrint} 
                className="flex items-center gap-2 px-6 py-2.5 rounded-2xl saree-gradient text-white text-xs font-bold shadow-md shadow-fuchsia-600/20 hover:shadow-lg hover:shadow-fuchsia-600/30 transition-all hover:-translate-y-0.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Generate & Print Label</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
