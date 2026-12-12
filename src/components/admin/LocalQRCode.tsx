'use client'

import QRCode from 'react-qr-code'

export default function LocalQRCode({ data, size = 100 }: { data: string; size?: number }) {
  return (
    <div className="bg-white p-1 inline-block">
      <QRCode value={data} size={size} level="M" />
    </div>
  )
}
