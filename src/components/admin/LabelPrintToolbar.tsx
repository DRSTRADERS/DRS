'use client'

import Link from 'next/link'
import { ArrowLeft, Printer } from 'lucide-react'

interface LabelPrintToolbarProps {
  orderId: string
  orderNumber: string
}

export default function LabelPrintToolbar({ orderId, orderNumber }: LabelPrintToolbarProps) {
  const handlePrint = () => {
    if (typeof window !== 'undefined' && typeof window.print === 'function') {
      window.print()
    }
  }

  return (
    <>
      <style jsx global>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 0;
          }
          html,
          body {
            width: 210mm !important;
            min-height: 297mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #ffffff !important;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          .a4-dispatch-sheet {
            width: 210mm !important;
            height: 297mm !important;
            min-height: 297mm !important;
            max-width: 210mm !important;
            padding: 8mm !important;
            margin: 0 !important;
            border: none !important;
            box-shadow: none !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
            page-break-after: avoid !important;
            break-inside: avoid !important;
          }
        }
      `}</style>

      <div className="print:hidden sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm mb-4">
        <div className="max-w-[210mm] mx-auto px-3 sm:px-4 py-3 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href={`/admin/orders/${orderId}`}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-800 text-xs font-bold transition-colors flex-shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Order</span>
            </Link>
            <div className="min-w-0 hidden xs:block">
              <p className="text-xs font-bold text-gray-900 truncate">
                A4 Dispatch Label &amp; Tax Invoice (210 × 297 mm)
              </p>
              <p className="text-[11px] font-mono text-purple-700 truncate">{orderNumber}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl saree-gradient text-white text-xs sm:text-sm font-bold shadow-md shadow-fuchsia-600/25 hover:shadow-lg active:scale-95 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print A4 / Save PDF</span>
          </button>
        </div>
      </div>
    </>
  )
}
