import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { parseJSON } from '@/lib/utils'
import { getDriverToken } from '@/lib/driverAuth'

function RealBarcode({ data, height = 40 }: { data: string, height?: number }) {
  return (
    <img 
      src={`https://barcode.tec-it.com/barcode.ashx?data=${encodeURIComponent(data)}&code=Code128&dpi=96&hidehrt=true`} 
      alt="Barcode" 
      style={{ width: '100%', height: `${height}px`, objectFit: 'fill' }} 
    />
  )
}

function RealQRCode({ data }: { data: string }) {
  return (
    <img 
      src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(data)}`} 
      alt="QR Code" 
      width={100} 
      height={100} 
    />
  )
}

export default async function PrintLabelPage({ params, searchParams }: { params: { id: string }, searchParams: Record<string, string> }) {
  const [order, gstSetting] = await Promise.all([
    prisma.order.findUnique({
      where: { id: params.id },
      include: { items: true },
    }),
    prisma.siteSettings.findUnique({
      where: { key: 'gst_number' },
    }),
  ])

  if (!order) notFound()

  const sellerGstin = gstSetting?.value || '33HVZPM3036F1Z7'
  const sellerPan = sellerGstin.length >= 12 ? sellerGstin.slice(2, 12) : 'HVZPM3036F'
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')
  const driverToken = getDriverToken(order.id)
  const driverPortalUrl = `${appUrl}/driver/orders/${order.id}?token=${driverToken}`

  const addr = parseJSON<Record<string, string>>(order.shippingAddr as string, {})
  const stateCodeStr = (addr.state || 'TN').trim().substring(0, 2).toUpperCase()
  const sender = searchParams.sender || 'DRS TRADERS, 8/166, Unnamed Road,, Salem, Tamil Nadu,\n636306, Puduppalayam , mariyamman temple, , mariyamman temple,\nEDAPPADI - 636306'
  const dateStr = order.createdAt.toISOString().split('T')[0]
  
  // Calculate basic tax info for invoice (assuming 5% GST for textiles)
  const gstRate = 5
  const taxableValue = (order.total / (1 + (gstRate/100))).toFixed(2)
  const igstAmount = (order.total - parseFloat(taxableValue)).toFixed(2)

  return (
    <div className="w-full max-w-[210mm] mx-auto bg-white text-black text-[11px] print:p-0 print:m-0" style={{ fontFamily: 'Arial, Helvetica, sans-serif', lineHeight: '1.4' }}>
      
      {/* --- TOP SECTION: SHIPPING LABEL --- */}
      <div className="border-2 border-black">
        {/* Header Row */}
        <div className="flex border-b-2 border-black font-bold">
          <div className="w-[15%] p-1 border-r-2 border-black text-center">STD</div>
          <div className="w-[70%] p-1 border-r-2 border-black">
            <div>Delhivery E2E COD</div>
            <div className="border-t border-black mt-1 pt-1">{order.orderNumber} | {order.paymentMode === 'cod' ? 'COD' : 'PREPAID'}</div>
          </div>
          <div className="w-[15%] p-1 text-center text-xl font-black">E</div>
        </div>

        {/* Main Body Grid */}
        <div className="flex border-b-2 border-black">
          
          {/* Left / Middle: Logos & QR */}
          <div className="w-[50%] border-r-2 border-black flex">
            {/* Vertical Barcode Area */}
            <div className="w-8 border-r-2 border-black flex flex-col items-center justify-center p-1 relative">
              <div className="origin-center -rotate-90 whitespace-nowrap font-bold text-[10px] absolute">
                (Z) MYA/HBB
              </div>
            </div>
            
            <div className="p-2 flex-1 flex flex-col">
              <div className="font-bold mb-1">Ordered through</div>
              <div className="mb-2">
                <img src="/logo.jpg" alt="DRS TRADERS" className="h-10 object-contain" />
              </div>
              <div className="flex justify-center mb-4 cursor-pointer" title="Click to preview the Mobile Driver Portal!">
                <a href={`/driver/orders/${order.id}?token=${driverToken}`} target="_blank">
                  <RealQRCode data={driverPortalUrl} />
                </a>
              </div>
              <div className="flex justify-between font-bold text-[10px]">
                <span>HBD: {dateStr.split('-')[2]} - {dateStr.split('-')[1]}</span>
                <span>CPD: {parseInt(dateStr.split('-')[2])+7} - {dateStr.split('-')[1]}</span>
              </div>
            </div>
            
            {/* Center Vertical Barcode */}
            <div className="w-8 border-l-2 border-black flex flex-col items-center justify-center p-1 relative">
              <div className="origin-center -rotate-90 whitespace-nowrap font-bold text-[10px] absolute">
                AWB No. {order.orderNumber.replace(/[^0-9]/g, '').substring(0,14) || '59311179446762'}
              </div>
            </div>
          </div>

          {/* Right: Address & Seller */}
          <div className="w-[50%] flex flex-col">
            <div className="p-2 border-b-2 border-black flex-1">
              <div className="font-bold mb-1">Shipping/Customer address:</div>
              <div className="text-sm font-bold uppercase">Name: {order.customerName}</div>
              <div className="uppercase">
                {addr.line1}<br/>
                {addr.line2 ? <>{addr.line2}<br/></> : ''}
                {addr.landmark ? <>Near {addr.landmark}<br/></> : ''}
                {addr.city} - {addr.pincode}, IN-{stateCodeStr}
              </div>
              <div className="font-bold mt-1">Ph: {order.customerPhone}</div>
            </div>
            <div className="p-2 text-[9px] leading-tight bg-gray-50 border-b-2 border-black">
              <strong>Sold By:</strong> {sender.replace(/\n/g, ', ')}<br/>
              <strong>GSTIN:</strong> {sellerGstin}
            </div>
            
            {/* SKU Table inside Right block */}
            <div>
              <div className="flex font-bold border-b-2 border-black bg-gray-100 text-center">
                <div className="w-10 border-r-2 border-black">QTY</div>
                <div className="flex-1">SKU ID | Description</div>
              </div>
              {order.items.map(item => (
                <div key={item.id} className="flex border-b border-gray-300 last:border-b-0">
                  <div className="w-10 p-1 border-r-2 border-black text-center font-bold">{item.quantity}</div>
                  <div className="p-1 flex-1 truncate">{item.title} {item.variant ? `(${item.variant})` : ''}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Horizontal Barcode */}
        <div className="p-2 border-b-2 border-black flex flex-col items-center">
          <div className="font-bold mb-1">{order.orderNumber.replace(/[^0-9]/g, '').substring(0,14) || '59311179446762'}</div>
          <RealBarcode data={order.orderNumber.replace(/[^0-9]/g, '').substring(0,14) || '59311179446762'} height={50} />
        </div>

        <div className="flex justify-between p-1 font-bold text-[10px]">
          <span>Not for resale.</span>
          <span>Printed at {new Date().toLocaleTimeString('en-IN', {hour12:false})}, {dateStr.split('-').reverse().join('/')}</span>
        </div>
      </div>

      {/* --- SCISSOR CUT LINE --- */}
      <div className="my-8 border-t-[3px] border-dashed border-gray-600 relative">
        <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-white px-4 text-gray-500 font-bold text-xs uppercase">✂ Cut Here ✂</div>
      </div>

      {/* --- BOTTOM SECTION: TAX INVOICE --- */}
      <div className="mb-8">
        <div className="flex justify-between items-start mb-6">
          <div className="flex gap-8">
            <h2 className="text-xl font-black uppercase">Tax Invoice</h2>
            <div className="text-[10px]">
              <div><strong>Order Id:</strong><br/>{order.orderNumber}</div>
              <div><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString('en-IN')}</div>
            </div>
            <div className="text-[10px]">
              <div><strong>Invoice No:</strong><br/>NUA5K8G27{order.id.substring(order.id.length-6).toUpperCase()}</div>
              <div><strong>Invoice Date:</strong> {new Date().toLocaleString('en-IN')}</div>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="text-[10px] text-right">
              <div><strong>GSTIN:</strong> {sellerGstin}</div>
              <div><strong>PAN:</strong> {sellerPan}</div>
            </div>
            <div>
              <RealQRCode data={driverPortalUrl} />
            </div>
          </div>
        </div>

        {/* Addresses */}
        <div className="flex gap-4 mb-6 text-[10px]">
          <div className="flex-1">
            <h3 className="font-bold mb-1 text-sm border-b border-gray-400 pb-1">Sold By</h3>
            <p className="whitespace-pre-wrap leading-relaxed">{sender}</p>
            <p className="font-bold mt-1">GST: {sellerGstin}</p>
          </div>
          <div className="flex-1">
            <h3 className="font-bold mb-1 text-sm border-b border-gray-400 pb-1">Billing Address</h3>
            <p className="font-bold uppercase">{order.customerName}</p>
            <p className="uppercase leading-relaxed">
              {addr.line1}<br/>
              {addr.line2 ? <>{addr.line2}<br/></> : ''}
              {addr.landmark ? <>Near {addr.landmark}<br/></> : ''}
              {addr.city} - {addr.pincode}, IN-{stateCodeStr}
            </p>
          </div>
          <div className="flex-1">
            <h3 className="font-bold mb-1 text-sm border-b border-gray-400 pb-1">Shipping ADDRESS</h3>
            <p className="font-bold uppercase">{order.customerName}</p>
            <p className="uppercase leading-relaxed">
              {addr.line1}<br/>
              {addr.line2 ? <>{addr.line2}<br/></> : ''}
              {addr.landmark ? <>Near {addr.landmark}<br/></> : ''}
              {addr.city} - {addr.pincode}, IN-{stateCodeStr}
            </p>
          </div>
        </div>

        {/* Invoice Table */}
        <table className="w-full border-collapse border border-black mb-4">
          <thead className="bg-gray-100 font-bold text-[10px] text-center border-b border-black">
            <tr>
              <th className="border border-black p-2">Product</th>
              <th className="border border-black p-2">Description</th>
              <th className="border border-black p-2">Qty</th>
              <th className="border border-black p-2">Gross Amount</th>
              <th className="border border-black p-2">Discount</th>
              <th className="border border-black p-2">Taxable Value</th>
              <th className="border border-black p-2">IGST</th>
              <th className="border border-black p-2">CESS</th>
              <th className="border border-black p-2">Total</th>
            </tr>
          </thead>
          <tbody className="text-center align-top">
            {order.items.map((item, i) => {
              const itemTaxable = (item.total / 1.05).toFixed(2)
              const itemIgst = (item.total - parseFloat(itemTaxable)).toFixed(2)
              return (
                <tr key={item.id} className="border-b border-black">
                  <td className="border border-black p-2 text-left w-1/4">
                    {item.title} {item.variant ? `(${item.variant})` : ''}
                  </td>
                  <td className="border border-black p-2 text-left">
                    HSN: 5407 | IGST: {gstRate}.00% | CESS: 0.00%
                  </td>
                  <td className="border border-black p-2">{item.quantity}</td>
                  <td className="border border-black p-2">{item.total.toFixed(2)}</td>
                  <td className="border border-black p-2">-0.00</td>
                  <td className="border border-black p-2">{itemTaxable}</td>
                  <td className="border border-black p-2">{itemIgst}</td>
                  <td className="border border-black p-2">0.00</td>
                  <td className="border border-black p-2">{item.total.toFixed(2)}</td>
                </tr>
              )
            })}
            {order.shippingFee > 0 && (
              <tr className="border-b border-black">
                <td className="border border-black p-2 text-left">Handling / Shipping Fee</td>
                <td className="border border-black p-2"></td>
                <td className="border border-black p-2">1</td>
                <td className="border border-black p-2">{order.shippingFee.toFixed(2)}</td>
                <td className="border border-black p-2">0.00</td>
                <td className="border border-black p-2">{order.shippingFee.toFixed(2)}</td>
                <td className="border border-black p-2">0.00</td>
                <td className="border border-black p-2">0.00</td>
                <td className="border border-black p-2">{order.shippingFee.toFixed(2)}</td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Totals Box */}
        <div className="flex border border-black p-2 font-bold justify-between bg-gray-100">
          <div>TOTAL QTY: {order.items.reduce((acc, item) => acc + item.quantity, 0)}</div>
          <div className="text-right">
            <div>TOTAL PRICE: {order.total.toFixed(2)}</div>
            <div className="font-normal text-[9px]">All values are in INR</div>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex justify-between mt-6 text-[10px]">
          <div>
            <strong>Seller Registered Address:</strong> DRS TRADERS,<br/>
            {sender.replace(/\n/g, ', ')}<br/>
            <strong>FSSAI License number:</strong> null
          </div>
          <div className="text-right flex flex-col items-center">
            <div className="w-32 h-16 border border-gray-300 flex items-center justify-center mb-1 bg-gray-50 text-gray-400 italic font-serif">DRS Signature</div>
            <strong>DRS TRADERS</strong>
            <p>Authorized Signature</p>
          </div>
        </div>
        
        <div className="mt-8 flex justify-between items-end font-bold">
          <div>E. & O.E.</div>
          <div className="text-center flex flex-col items-center">
            <div className="text-sm mb-1">Ordered Through</div>
            <img src="/logo.jpg" alt="DRS TRADERS" className="h-8 object-contain" />
          </div>
          <div></div>
        </div>
      </div>

      <script dangerouslySetInnerHTML={{ __html: `window.onload = function() { window.print(); }` }} />
    </div>
  )
}
