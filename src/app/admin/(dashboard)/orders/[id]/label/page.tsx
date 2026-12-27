import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { parseJSON, formatVariantSummary } from '@/lib/utils'
import { getDriverToken } from '@/lib/driverAuth'
import { resolvePlaceOfSupply, resolveHsnAndRate, formatInvoiceNo } from '@/lib/gst'
import LocalQRCode from '@/components/admin/LocalQRCode'
import LabelPrintToolbar from '@/components/admin/LabelPrintToolbar'

function formatVariantLabel(raw?: string | null): string {
  return formatVariantSummary(raw)
}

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
  return <LocalQRCode data={data} size={100} />
}

export default async function PrintLabelPage({ params, searchParams }: { params: { id: string }, searchParams: Record<string, string> }) {
  const [order, gstSetting] = await (async () => {
    try {
      return await Promise.all([
        prisma.order.findUnique({
          where: { id: params.id },
          include: {
            items: {
              include: {
                product: { select: { category: true, subcategory: true, specs: true } },
              },
            },
          },
        }),
        prisma.siteSettings.findUnique({
          where: { key: 'gst_number' },
        }),
      ])
    } finally {
      await releaseIdlePrisma()
    }
  })()

  if (!order) notFound()

  const sellerGstin = gstSetting?.value || '33HVZPM3036F1Z7'
  const sellerStateCode = sellerGstin.slice(0, 2)
  const sellerPan = sellerGstin.length >= 12 ? sellerGstin.slice(2, 12) : 'HVZPM3036F'
  const appUrl = (process.env.NEXT_PUBLIC_APP_URL || 'https://www.drstraders.in').replace(/\/$/, '')
  const driverToken = getDriverToken(order.id)
  const driverPortalUrl = `${appUrl}/driver/orders/${order.id}?token=${driverToken}`

  const addr = parseJSON<Record<string, string>>(order.shippingAddr as string, {})
  const pos = resolvePlaceOfSupply(addr.state, addr.pincode)
  const isIntraState = pos.code === sellerStateCode
  const stateCodeStr = pos.posLabel
  const sender = searchParams.sender || 'DRS TRADERS, 8/166, Unnamed Road, Salem, Tamil Nadu - 636306, Edappadi'
  const hbdDate = new Date(order.createdAt)
  const cpdDate = new Date(hbdDate.getTime() + 7 * 24 * 60 * 60 * 1000)
  const formatDayMonth = (d: Date) =>
    `${String(d.getDate()).padStart(2, '0')} - ${String(d.getMonth() + 1).padStart(2, '0')}`
  const dateStr = order.createdAt.toISOString().split('T')[0]
  const invoiceNo = formatInvoiceNo(order.id, order.orderNumber)
  const grossSubtotal = order.items.reduce((acc, it) => acc + it.total, 0)
  const totalDiscount = Number(order.discount || 0)

  const weightLabel = typeof searchParams.weight === 'string' ? searchParams.weight.trim() : ''
  const sizeLabel = typeof searchParams.size === 'string' ? searchParams.size.trim() : ''

  return (
    <div className="pb-10 print:pb-0 print:m-0">
      <LabelPrintToolbar orderId={order.id} orderNumber={order.orderNumber} />

      <div className="w-full overflow-x-auto px-2 sm:px-4 print:overflow-visible print:px-0">
        <div
          className="a4-dispatch-sheet w-[210mm] min-h-[297mm] mx-auto bg-white text-black text-[10.5px] p-[8mm] border border-gray-300 shadow-md box-border print:shadow-none print:border-0 print:m-0"
          style={{ fontFamily: 'Arial, Helvetica, sans-serif', lineHeight: '1.3' }}
        >
      
      {/* --- TOP SECTION: SHIPPING LABEL --- */}
      <div className="border-2 border-black">
        {/* Header Row */}
        <div className="flex border-b-2 border-black font-bold">
          <div className="w-[15%] p-1 border-r-2 border-black text-center">STD</div>
          <div className="w-[70%] p-1 border-r-2 border-black">
            <div>Delhivery E2E {order.paymentMode === 'cod' ? 'COD' : 'PREPAID'}</div>
            <div className="border-t border-black mt-1 pt-1 flex flex-wrap justify-between gap-2">
              <span>{order.orderNumber} | {order.paymentMode === 'cod' ? 'COD' : 'PREPAID'}</span>
              {(weightLabel || sizeLabel) && (
                <span>
                  {weightLabel ? `Wt: ${weightLabel} kg` : ''}
                  {weightLabel && sizeLabel ? ' · ' : ''}
                  {sizeLabel ? `Dim: ${sizeLabel}` : ''}
                </span>
              )}
            </div>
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
              <div className="mb-1.5">
                <img src="/logo.jpg" alt="DRS TRADERS" className="h-9 object-contain" />
              </div>
              <div className="flex justify-center mb-2 cursor-pointer" title="Click to preview the Mobile Driver Portal!">
                <a href={`/driver/orders/${order.id}?token=${driverToken}`} target="_blank">
                  <RealQRCode data={driverPortalUrl} />
                </a>
              </div>
              <div className="flex justify-between font-bold text-[10px]">
                <span>HBD: {formatDayMonth(hbdDate)}</span>
                <span>CPD: {formatDayMonth(cpdDate)}</span>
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
              {order.items.map(item => {
                const varLabel = formatVariantLabel(item.variant)
                return (
                  <div key={item.id} className="flex border-b border-gray-300 last:border-b-0">
                    <div className="w-10 p-1 border-r-2 border-black text-center font-bold">{item.quantity}</div>
                    <div className="p-1 flex-1 truncate">{item.title} {varLabel ? `(${varLabel})` : ''}</div>
                  </div>
                )
              })}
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
          <span>Printed at {new Date().toLocaleTimeString('en-IN', { hour12: false, timeZone: 'Asia/Kolkata' })}, {new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date())}</span>
        </div>
      </div>

      {/* --- SCISSOR CUT LINE --- */}
      <div className="my-3.5 border-t-[2px] border-dashed border-gray-600 relative">
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-white px-4 text-gray-500 font-bold text-[11px] uppercase">✂ Cut Here ✂</div>
      </div>

      {/* --- BOTTOM SECTION: TAX INVOICE --- */}
      <div className="mb-1">
        <div className="flex justify-between items-start mb-3">
          <div className="flex gap-8">
            <h2 className="text-xl font-black uppercase">Tax Invoice</h2>
            <div className="text-[10px]">
              <div><strong>Order Id:</strong><br/>{order.orderNumber}</div>
              <div><strong>Order Date:</strong> {new Date(order.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
            </div>
            <div className="text-[10px]">
              <div><strong>Invoice No:</strong><br/>{invoiceNo}</div>
              <div><strong>Invoice Date:</strong> {new Date(order.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}</div>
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
        <div className="flex gap-4 mb-4 text-[10px]">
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
              {isIntraState ? (
                <>
                  <th className="border border-black p-2">CGST</th>
                  <th className="border border-black p-2">SGST</th>
                </>
              ) : (
                <th className="border border-black p-2">IGST</th>
              )}
              <th className="border border-black p-2">CESS</th>
              <th className="border border-black p-2">Total</th>
            </tr>
          </thead>
          <tbody className="text-center align-top">
            {order.items.map((item) => {
              const varLabel = formatVariantLabel(item.variant)
              const { hsn, rate } = resolveHsnAndRate(item)
              const itemDiscount =
                grossSubtotal > 0 && totalDiscount > 0
                  ? Number(((totalDiscount * item.total) / grossSubtotal).toFixed(2))
                  : 0
              const itemNet = Math.max(0, item.total - itemDiscount)
              const itemTaxable = itemNet / (1 + rate / 100)
              const itemTax = itemNet - itemTaxable
              const halfTax = (itemTax / 2).toFixed(2)
              return (
                <tr key={item.id} className="border-b border-black">
                  <td className="border border-black p-2 text-left w-1/4">
                    {item.title} {varLabel ? `(${varLabel})` : ''}
                  </td>
                  <td className="border border-black p-2 text-left">
                    HSN: {hsn} | {isIntraState ? `CGST+SGST: ${rate}%` : `IGST: ${rate}%`} | CESS: 0.00%
                  </td>
                  <td className="border border-black p-2">{item.quantity}</td>
                  <td className="border border-black p-2">{item.total.toFixed(2)}</td>
                  <td className="border border-black p-2">{itemDiscount > 0 ? `-${itemDiscount.toFixed(2)}` : '0.00'}</td>
                  <td className="border border-black p-2">{itemTaxable.toFixed(2)}</td>
                  {isIntraState ? (
                    <>
                      <td className="border border-black p-2">{halfTax}</td>
                      <td className="border border-black p-2">{halfTax}</td>
                    </>
                  ) : (
                    <td className="border border-black p-2">{itemTax.toFixed(2)}</td>
                  )}
                  <td className="border border-black p-2">0.00</td>
                  <td className="border border-black p-2">{itemNet.toFixed(2)}</td>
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
                {isIntraState ? (
                  <>
                    <td className="border border-black p-2">0.00</td>
                    <td className="border border-black p-2">0.00</td>
                  </>
                ) : (
                  <td className="border border-black p-2">0.00</td>
                )}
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
        <div className="flex justify-between mt-4 text-[10px]">
          <div>
            <strong>Seller Registered Address:</strong> DRS TRADERS,<br/>
            {sender.replace(/\n/g, ', ')}<br/>
            <strong>Place of Supply:</strong> {pos.posLabel}
          </div>
          <div className="text-right flex flex-col items-center">
            <div className="w-32 h-14 border border-gray-300 flex items-center justify-center mb-1 bg-gray-50 text-gray-400 italic font-serif">DRS Signature</div>
            <strong>DRS TRADERS</strong>
            <p>Authorized Signature</p>
          </div>
        </div>
        
        <div className="mt-3 flex justify-between items-end font-bold">
          <div>E. & O.E.</div>
          <div className="text-center flex flex-col items-center">
            <div className="text-xs mb-0.5">Ordered Through</div>
            <img src="/logo.jpg" alt="DRS TRADERS" className="h-7 object-contain" />
          </div>
          <div></div>
        </div>
      </div>
        </div>
      </div>
    </div>
  )
}
