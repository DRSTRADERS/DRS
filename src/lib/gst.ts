import { parseJSON } from '@/lib/utils'
import { getCanonicalClothesSubcategory, getCanonicalCoconutSubcategory } from '@/lib/constants'

export interface GstStateInfo {
  code: string
  name: string
  aliases: string[]
}

export const GST_STATES: GstStateInfo[] = [
  { code: '01', name: 'Jammu and Kashmir', aliases: ['jammu', 'kashmir', 'j&k', 'jk', 'jammu & kashmir'] },
  { code: '02', name: 'Himachal Pradesh', aliases: ['hp', 'himachal'] },
  { code: '03', name: 'Punjab', aliases: ['pb', 'punjab'] },
  { code: '04', name: 'Chandigarh', aliases: ['ch', 'chandigarh'] },
  { code: '05', name: 'Uttarakhand', aliases: ['uk', 'uttarakhand', 'uttaranchal', 'ua'] },
  { code: '06', name: 'Haryana', aliases: ['hr', 'haryana'] },
  { code: '07', name: 'Delhi', aliases: ['dl', 'delhi', 'new delhi', 'ncr'] },
  { code: '08', name: 'Rajasthan', aliases: ['rj', 'rajasthan'] },
  { code: '09', name: 'Uttar Pradesh', aliases: ['up', 'uttar pradesh'] },
  { code: '10', name: 'Bihar', aliases: ['br', 'bihar'] },
  { code: '11', name: 'Sikkim', aliases: ['sk', 'sikkim'] },
  { code: '12', name: 'Arunachal Pradesh', aliases: ['ar', 'arunachal'] },
  { code: '13', name: 'Nagaland', aliases: ['nl', 'nagaland'] },
  { code: '14', name: 'Manipur', aliases: ['mn', 'manipur'] },
  { code: '15', name: 'Mizoram', aliases: ['mz', 'mizoram'] },
  { code: '16', name: 'Tripura', aliases: ['tr', 'tripura'] },
  { code: '17', name: 'Meghalaya', aliases: ['ml', 'meghalaya'] },
  { code: '18', name: 'Assam', aliases: ['as', 'assam'] },
  { code: '19', name: 'West Bengal', aliases: ['wb', 'west bengal', 'bengal', 'kolkata'] },
  { code: '20', name: 'Jharkhand', aliases: ['jh', 'jharkhand'] },
  { code: '21', name: 'Odisha', aliases: ['od', 'or', 'odisha', 'orissa'] },
  { code: '22', name: 'Chhattisgarh', aliases: ['cg', 'ct', 'chhattisgarh', 'chattisgarh'] },
  { code: '23', name: 'Madhya Pradesh', aliases: ['mp', 'madhya pradesh'] },
  { code: '24', name: 'Gujarat', aliases: ['gj', 'gujarat'] },
  { code: '26', name: 'Dadra and Nagar Haveli and Daman and Diu', aliases: ['dn', 'dd', 'daman', 'diu', 'dadra'] },
  { code: '27', name: 'Maharashtra', aliases: ['mh', 'maharashtra', 'mumbai', 'pune'] },
  { code: '29', name: 'Karnataka', aliases: ['ka', 'karnataka', 'bengaluru', 'bangalore'] },
  { code: '30', name: 'Goa', aliases: ['ga', 'goa'] },
  { code: '31', name: 'Lakshadweep', aliases: ['ld', 'lakshadweep'] },
  { code: '32', name: 'Kerala', aliases: ['kl', 'kerala', 'kochi', 'cochin'] },
  { code: '33', name: 'Tamil Nadu', aliases: ['tn', 'tamil nadu', 'tamilnadu', 'salem', 'chennai', 'coimbatore', 'madurai'] },
  { code: '34', name: 'Puducherry', aliases: ['py', 'puducherry', 'pondicherry'] },
  { code: '35', name: 'Andaman and Nicobar Islands', aliases: ['an', 'andaman', 'nicobar'] },
  { code: '36', name: 'Telangana', aliases: ['ts', 'tg', 'telangana', 'hyderabad'] },
  { code: '37', name: 'Andhra Pradesh', aliases: ['ap', 'andhra', 'andhra pradesh'] },
  { code: '38', name: 'Ladakh', aliases: ['la', 'ladakh'] },
]

export function getStateByCode(code: string): GstStateInfo {
  const found = GST_STATES.find((s) => s.code === code)
  return found || { code: '33', name: 'Tamil Nadu', aliases: [] }
}

/**
 * Resolves customer state & GST Place of Supply (e.g. "33-Tamil Nadu")
 * Falls back to Indian postal pincode prefix when state text is ambiguous.
 */
export function resolvePlaceOfSupply(
  rawState?: string,
  rawPincode?: string,
  buyerGstin?: string | null,
  defaultStateCode = '33'
): { code: string; name: string; posLabel: string } {
  // 1. If valid buyer GSTIN is provided, its first 2 digits define the registered state
  if (buyerGstin) {
    const cleanGstin = buyerGstin.trim().toUpperCase()
    if (/^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/.test(cleanGstin)) {
      const code = cleanGstin.slice(0, 2)
      const st = GST_STATES.find((s) => s.code === code)
      if (st) return { code: st.code, name: st.name, posLabel: `${st.code}-${st.name}` }
    }
  }

  // 2. Match state name or code
  const stateClean = (rawState || '').trim().toLowerCase()
  if (stateClean) {
    const exactCode = stateClean.match(/^(\d{2})/)
    if (exactCode) {
      const st = GST_STATES.find((s) => s.code === exactCode[1])
      if (st) return { code: st.code, name: st.name, posLabel: `${st.code}-${st.name}` }
    }
    // Pass 1: exact match on state name or alias
    for (const st of GST_STATES) {
      if (
        st.name.toLowerCase() === stateClean ||
        st.aliases.some((a) => stateClean === a)
      ) {
        return { code: st.code, name: st.name, posLabel: `${st.code}-${st.name}` }
      }
    }
    // Pass 2: substring match for 3+ char aliases, word-boundary match for 2-char abbreviations (e.g. 'tn', 'up', 'ga')
    for (const st of GST_STATES) {
      if (
        st.aliases.some((a) =>
          a.length >= 3
            ? stateClean.includes(a)
            : new RegExp(`\\b${a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(stateClean)
        )
      ) {
        return { code: st.code, name: st.name, posLabel: `${st.code}-${st.name}` }
      }
    }
  }

  // 3. Fallback to Indian Pincode 2-digit prefix
  const pin = (rawPincode || '').replace(/\D/g, '')
  if (pin.length >= 2) {
    const p2 = parseInt(pin.slice(0, 2), 10)
    let code = ''
    if (p2 === 11) code = '07' // Delhi
    else if (p2 >= 12 && p2 <= 13) code = '06' // Haryana
    else if (p2 >= 14 && p2 <= 15) code = '03' // Punjab
    else if (p2 === 16) code = '04' // Chandigarh
    else if (p2 === 17) code = '02' // HP
    else if (p2 >= 18 && p2 <= 19) code = '01' // J&K
    else if (p2 >= 20 && p2 <= 28) code = '09' // UP
    else if (p2 >= 30 && p2 <= 34) code = '08' // Rajasthan
    else if (p2 >= 36 && p2 <= 39) code = '24' // Gujarat
    else if (p2 >= 40 && p2 <= 44) code = '27' // Maharashtra
    else if (p2 >= 45 && p2 <= 48) code = '23' // MP
    else if (p2 === 49) code = '22' // Chhattisgarh
    else if (p2 === 50) code = '36' // Telangana
    else if (p2 >= 51 && p2 <= 53) code = '37' // Andhra Pradesh
    else if (p2 >= 56 && p2 <= 59) code = '29' // Karnataka
    else if (p2 >= 60 && p2 <= 64) code = '33' // Tamil Nadu
    else if (p2 >= 67 && p2 <= 69) code = '32' // Kerala
    else if (p2 >= 70 && p2 <= 74) code = '19' // West Bengal
    else if (p2 >= 75 && p2 <= 77) code = '21' // Odisha
    else if (p2 === 78) code = '18' // Assam
    else if (p2 >= 80 && p2 <= 85) code = '10' // Bihar

    if (code) {
      const st = GST_STATES.find((s) => s.code === code)
      if (st) return { code: st.code, name: st.name, posLabel: `${st.code}-${st.name}` }
    }
  }

  const fallback = getStateByCode(defaultStateCode)
  return { code: fallback.code, name: fallback.name, posLabel: `${fallback.code}-${fallback.name}` }
}

export function round2(val: number): number {
  return Math.round((val + Number.EPSILON) * 100) / 100
}

/**
 * Resolves HSN code, UQC, Description, and GST Rate (%) for an OrderItem.
 * Priority: product.specs (hsn/gst) -> category/subcategory GST rules.
 */
export function resolveHsnAndRate(
  item: {
    title: string
    price: number
    product?: {
      category?: string | null
      subcategory?: string | null
      specs?: string | Record<string, any> | null
    } | null
  },
  overrides?: {
    textileRate?: number
    coconutRate?: number
  }
): { hsn: string; rate: number; uqc: string; hsnDesc: string } {
  const specs = parseJSON<Record<string, any>>(item.product?.specs, {})
  const specEntries = Object.entries(specs || {}).reduce<Record<string, string>>((acc, [k, v]) => {
    acc[k.toLowerCase().trim()] = String(v || '').trim()
    return acc
  }, {})

  const customHsn =
    specEntries['hsn'] ||
    specEntries['hsn_code'] ||
    specEntries['hsn code'] ||
    specEntries['hsncode'] ||
    ''
  const customRateStr =
    specEntries['gst'] ||
    specEntries['gst_rate'] ||
    specEntries['gst rate'] ||
    specEntries['tax_rate'] ||
    specEntries['tax'] ||
    ''
  const parsedCustomRate = customRateStr ? parseFloat(customRateStr.replace(/[^0-9.]/g, '')) : NaN

  const cat = (item.product?.category || '').toLowerCase()
  const sub = (item.product?.subcategory || '').toLowerCase()
  const titleLower = (item.title || '').toLowerCase()

  const isCoconut =
    cat.includes('coco') ||
    ['cocopeat', 'coconut', 'coir', 'oil', 'scrubber'].some((k) => sub.includes(k) || titleLower.includes(k))

  let hsn = '5407'
  let rate = 5
  let uqc = 'PCS-PIECES'
  let hsnDesc = 'Woven Textile Fabrics / Sarees'

  if (isCoconut) {
    const canonicalCoco = getCanonicalCoconutSubcategory({
      title: item.title,
      category: item.product?.category || '',
      subcategory: item.product?.subcategory || '',
    })

    if (canonicalCoco === 'coconut-oil' || titleLower.includes('oil')) {
      hsn = '1513'
      rate = overrides?.coconutRate ?? 5
      uqc = 'NOS-NUMBERS'
      hsnDesc = 'Coconut (Copra) Oil & Fractions'
    } else if (canonicalCoco === 'coconut-scrubber' || titleLower.includes('scrubber')) {
      hsn = '9603'
      rate = overrides?.coconutRate ?? 12
      uqc = 'PCS-PIECES'
      hsnDesc = 'Coir & Natural Fiber Scrubbers'
    } else if (canonicalCoco === 'coconut' && !titleLower.includes('peat') && !titleLower.includes('oil')) {
      hsn = '0801'
      rate = 0
      uqc = 'NOS-NUMBERS'
      hsnDesc = 'Coconuts, Fresh or Dried (Exempt)'
    } else {
      // Cocopeat bricks / powder / coir pith
      hsn = '5305'
      rate = overrides?.coconutRate ?? 5
      uqc = 'KGS-KILOGRAMS'
      hsnDesc = 'Coconut Coir Pith / Cocopeat Blocks & Powder'
    }
  } else {
    const canonicalClothes = getCanonicalClothesSubcategory({
      title: item.title,
      category: item.product?.category || '',
      subcategory: item.product?.subcategory || '',
    })

    if (canonicalClothes === 'shirt') {
      hsn = '6205'
      // Standard Indian Apparel GST slab: 5% up to Rs 1000, 12% above Rs 1000
      rate = overrides?.textileRate ?? (item.price > 1000 ? 12 : 5)
      uqc = 'PCS-PIECES'
      hsnDesc = 'Mens & Boys Woven / Cotton Shirts'
    } else if (canonicalClothes === 'pant') {
      hsn = '6203'
      rate = overrides?.textileRate ?? (item.price > 1000 ? 12 : 5)
      uqc = 'PCS-PIECES'
      hsnDesc = 'Trousers, Pants & Apparel'
    } else if (canonicalClothes === 'vesti') {
      hsn = '6207'
      rate = overrides?.textileRate ?? 5
      uqc = 'PCS-PIECES'
      hsnDesc = 'Traditional Dhoti / Vesti'
    } else {
      // Saree
      hsn = titleLower.includes('cotton') && !titleLower.includes('silk') ? '5208' : '5407'
      rate = overrides?.textileRate ?? 5
      uqc = 'PCS-PIECES'
      hsnDesc = 'Silk & Cotton Woven Sarees'
    }
  }

  return {
    hsn: customHsn || hsn,
    rate: !isNaN(parsedCustomRate) ? parsedCustomRate : rate,
    uqc,
    hsnDesc,
  }
}

export function formatInvoiceNo(orderId: string, orderNumber: string): string {
  const cleanId = orderId.replace(/[^a-zA-Z0-9]/g, '')
  const suffix = cleanId.slice(-6).toUpperCase()
  return `DRS/${suffix}`
}

export function formatGstDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  const yyyy = d.getFullYear()
  return `${dd}-${mm}-${yyyy}`
}

export function formatFinancialPeriod(date: Date): string {
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const yyyy = date.getFullYear()
  return `${mm}${yyyy}`
}

export interface GstB2bRow {
  orderId: string
  orderNumber: string
  invoiceNo: string
  invoiceDate: string
  buyerGstin: string
  buyerName: string
  pos: string
  posCode: string
  reverseCharge: 'N' | 'Y'
  invoiceType: 'Regular B2B'
  invoiceValue: number
  rate: number
  taxableValue: number
  igst: number
  cgst: number
  sgst: number
  cess: number
  status: string
}

export interface GstB2clRow {
  orderId: string
  orderNumber: string
  invoiceNo: string
  invoiceDate: string
  pos: string
  posCode: string
  invoiceValue: number
  rate: number
  taxableValue: number
  igst: number
  cess: number
}

export interface GstB2csRow {
  type: 'OE' | 'E'
  pos: string
  posCode: string
  supplyType: 'Intra-State' | 'Inter-State'
  rate: number
  taxableValue: number
  igst: number
  cgst: number
  sgst: number
  cess: number
  grossValue: number
  orderCount: number
}

export interface GstHsnRow {
  hsn: string
  description: string
  uqc: string
  rate: number
  totalQty: number
  totalValue: number
  taxableValue: number
  igst: number
  cgst: number
  sgst: number
  cess: number
}

export interface GstMtrRow {
  orderId: string
  orderNumber: string
  invoiceNo: string
  invoiceDate: string
  orderStatus: string
  paymentMode: string
  paymentStatus: string
  transactionType: 'B2B' | 'B2CL' | 'B2CS' | 'Cancel'
  customerName: string
  buyerGstin: string
  shipToCity: string
  shipToState: string
  pos: string
  supplyType: 'Intra-State' | 'Inter-State'
  itemTitle: string
  sku: string
  hsn: string
  uqc: string
  qty: number
  rate: number
  grossTotal: number
  taxableValue: number
  cgstRate: number
  cgstAmount: number
  sgstRate: number
  sgstAmount: number
  igstRate: number
  igstAmount: number
  totalTax: number
}

export interface GstReportResult {
  meta: {
    sellerName: string
    sellerGstin: string
    sellerStateCode: string
    sellerStateName: string
    periodLabel: string
    filingPeriodMMYYYY: string
    startDate: string
    endDate: string
    totalOrdersFetched: number
    activeOrdersCount: number
    cancelledOrdersCount: number
    generatedAt: string
  }
  summary: {
    grossTurnover: number
    taxableTurnover: number
    exemptTurnover: number
    totalOutputTax: number
    totalCgst: number
    totalSgst: number
    totalIgst: number
    totalCess: number
    totalShippingFee: number
    totalDiscount: number
    b2bCount: number
    b2bValue: number
    b2clCount: number
    b2clValue: number
    b2csCount: number
    b2csValue: number
    cancelledValue: number
  }
  gstr1: {
    b2b: GstB2bRow[]
    b2cl: GstB2clRow[]
    b2cs: GstB2csRow[]
    hsn: GstHsnRow[]
    docs: {
      docType: string
      srNoFrom: string
      srNoTo: string
      totalNumber: number
      cancelled: number
      netIssued: number
    }[]
    cancelled: GstMtrRow[]
    gstnJson: Record<string, any>
  }
  gstr3b: {
    table31: {
      section: string
      natureOfSupplies: string
      taxableValue: number
      igst: number
      cgst: number
      sgst: number
      cess: number
    }[]
    table32: {
      pos: string
      posCode: string
      taxableValue: number
      igst: number
    }[]
    table61: {
      description: string
      igst: number
      cgst: number
      sgst: number
      cess: number
      total: number
    }[]
  }
  mtrLedger: GstMtrRow[]
}

const VALID_GSTIN_REGEX = /^\d{2}[A-Z]{5}\d{4}[A-Z]{1}[A-Z\d]{1}[Z]{1}[A-Z\d]{1}$/

export function isValidGstin(gstin?: string | null): boolean {
  if (!gstin) return false
  return VALID_GSTIN_REGEX.test(gstin.trim().toUpperCase())
}

export function generateGstReportData(params: {
  orders: any[]
  sellerGstin: string
  periodLabel: string
  filingPeriodMMYYYY: string
  startDate: Date
  endDate: Date
  includeShippingInTax?: boolean
  statusFilter?: 'valid' | 'delivered' | 'all'
}): GstReportResult {
  const {
    orders,
    sellerGstin: rawSellerGstin,
    periodLabel,
    filingPeriodMMYYYY,
    startDate,
    endDate,
    includeShippingInTax = true,
    statusFilter = 'valid',
  } = params

  const sellerGstin = (rawSellerGstin || '33HVZPM3036F1Z7').trim().toUpperCase()
  const sellerStateCode = /^\d{2}/.test(sellerGstin) ? sellerGstin.slice(0, 2) : '33'
  const sellerState = getStateByCode(sellerStateCode)

  const b2bList: GstB2bRow[] = []
  const b2clList: GstB2clRow[] = []
  const b2csMap = new Map<string, GstB2csRow>()
  const hsnMap = new Map<string, GstHsnRow>()
  const table32Map = new Map<string, { pos: string; posCode: string; taxableValue: number; igst: number }>()
  const mtrLedger: GstMtrRow[] = []
  const cancelledLedger: GstMtrRow[] = []

  let activeOrdersCount = 0
  let cancelledOrdersCount = 0
  let cancelledValue = 0

  let grossTurnover = 0
  let taxableTurnover = 0
  let exemptTurnover = 0
  let totalCgst = 0
  let totalSgst = 0
  let totalIgst = 0
  const totalCess = 0
  let totalShippingFee = 0
  let totalDiscount = 0

  let b2bValue = 0
  let b2clValue = 0
  let b2csValue = 0
  let b2bCount = 0
  let b2clCount = 0
  let b2csCount = 0

  const allInvoiceNos: string[] = []

  for (const order of orders) {
    const invoiceNo = formatInvoiceNo(order.id, order.orderNumber)
    const invoiceDate = formatGstDate(order.createdAt)
    allInvoiceNos.push(invoiceNo)

    const addr = parseJSON<Record<string, string>>(order.shippingAddr, {})
    const buyerGstinRaw = (order.gstNumber || '').trim().toUpperCase()
    const isB2b = Boolean(order.gstInvoice && isValidGstin(buyerGstinRaw))
    const pos = resolvePlaceOfSupply(addr.state, addr.pincode, isB2b ? buyerGstinRaw : null, sellerStateCode)
    const isInterState = pos.code !== sellerStateCode
    const supplyType: 'Intra-State' | 'Inter-State' = isInterState ? 'Inter-State' : 'Intra-State'

    const isCancelled = order.status === 'cancelled'
    if (isCancelled) {
      cancelledOrdersCount++
      cancelledValue = round2(cancelledValue + (order.total || 0))
    }

    // Respect status filter for active reporting
    const includeInActiveReport =
      statusFilter === 'delivered'
        ? order.status === 'delivered'
        : !isCancelled

    // Compute per-item pro-rata order discount / shipping allocation so item sums reconcile cleanly with order.total
    const items = Array.isArray(order.items) ? order.items : []
    const rawItemsSum = items.reduce((s: number, it: any) => s + (it.total || 0), 0) || order.subtotal || 1

    // Target gross invoice value (paid/collectible by buyer)
    const orderGross = Math.max(0, order.total || 0)
    const discountAmount = order.discount || 0
    const shippingAmount = order.shippingFee || 0

    // Separate item line allocations
    const orderRateGroups = new Map<
      number,
      { rate: number; taxableValue: number; igst: number; cgst: number; sgst: number; gross: number }
    >()

    const buildLineEntries = () => {
      const entries: {
        title: string
        sku: string
        hsn: string
        uqc: string
        hsnDesc: string
        qty: number
        rate: number
        grossTotal: number
        taxableValue: number
        cgst: number
        sgst: number
        igst: number
      }[] = []

      // Factor to adjust raw item totals for coupon discount proportionally
      const netItemsTarget = includeShippingInTax
        ? Math.max(0, orderGross)
        : Math.max(0, orderGross - shippingAmount)

      const scaleFactor = rawItemsSum > 0 ? netItemsTarget / rawItemsSum : 1

      for (let idx = 0; idx < items.length; idx++) {
        const it = items[idx]
        const { hsn, rate, uqc, hsnDesc } = resolveHsnAndRate({
          title: it.title,
          price: it.price,
          product: it.product,
        })

        const allocatedGross = round2((it.total || 0) * scaleFactor)
        const taxableVal = rate > 0 ? round2(allocatedGross / (1 + rate / 100)) : allocatedGross
        const totalTaxAmt = round2(allocatedGross - taxableVal)

        const cgst = !isInterState ? round2(totalTaxAmt / 2) : 0
        const sgst = !isInterState ? round2(totalTaxAmt - cgst) : 0
        const igst = isInterState ? totalTaxAmt : 0

        entries.push({
          title: it.title + (it.variant ? ` (${it.variant})` : ''),
          sku: it.product?.sku || it.productId?.slice(-6)?.toUpperCase() || 'SKU',
          hsn,
          uqc,
          hsnDesc,
          qty: it.quantity || 1,
          rate,
          grossTotal: allocatedGross,
          taxableValue: taxableVal,
          cgst,
          sgst,
          igst,
        })
      }

      // If shipping is NOT taxed inside items and shipping > 0, add SAC 996812 shipping line
      if (!includeShippingInTax && shippingAmount > 0) {
        const rate = 18
        const taxableVal = round2(shippingAmount / (1 + rate / 100))
        const totalTaxAmt = round2(shippingAmount - taxableVal)
        const cgst = !isInterState ? round2(totalTaxAmt / 2) : 0
        const sgst = !isInterState ? round2(totalTaxAmt - cgst) : 0
        const igst = isInterState ? totalTaxAmt : 0
        entries.push({
          title: 'Shipping & Handling Charges',
          sku: 'SAC-996812',
          hsn: '996812',
          uqc: 'OTH-OTHERS',
          hsnDesc: 'Courier / Postal & Shipping Services',
          qty: 1,
          rate,
          grossTotal: round2(shippingAmount),
          taxableValue: taxableVal,
          cgst,
          sgst,
          igst,
        })
      }

      return entries
    }

    const lineEntries = buildLineEntries()
    const isB2cl = !isB2b && isInterState && orderGross > 250000
    const txType: 'B2B' | 'B2CL' | 'B2CS' | 'Cancel' = isCancelled
      ? 'Cancel'
      : isB2b
      ? 'B2B'
      : isB2cl
      ? 'B2CL'
      : 'B2CS'

    for (const line of lineEntries) {
      const mtrRow: GstMtrRow = {
        orderId: order.id,
        orderNumber: order.orderNumber,
        invoiceNo,
        invoiceDate,
        orderStatus: order.status,
        paymentMode: order.paymentMode,
        paymentStatus: order.paymentStatus,
        transactionType: txType,
        customerName: order.customerName,
        buyerGstin: isB2b ? buyerGstinRaw : '',
        shipToCity: addr.city || '',
        shipToState: addr.state || pos.name,
        pos: pos.posLabel,
        supplyType,
        itemTitle: line.title,
        sku: line.sku,
        hsn: line.hsn,
        uqc: line.uqc,
        qty: line.qty,
        rate: line.rate,
        grossTotal: line.grossTotal,
        taxableValue: line.taxableValue,
        cgstRate: !isInterState ? line.rate / 2 : 0,
        cgstAmount: line.cgst,
        sgstRate: !isInterState ? line.rate / 2 : 0,
        sgstAmount: line.sgst,
        igstRate: isInterState ? line.rate : 0,
        igstAmount: line.igst,
        totalTax: round2(line.cgst + line.sgst + line.igst),
      }

      if (isCancelled) {
        cancelledLedger.push(mtrRow)
        if (statusFilter === 'all') mtrLedger.push(mtrRow)
      } else if (includeInActiveReport) {
        mtrLedger.push(mtrRow)
      }
    }

    if (!includeInActiveReport) continue

    activeOrdersCount++
    totalShippingFee = round2(totalShippingFee + shippingAmount)
    totalDiscount = round2(totalDiscount + discountAmount)

    if (isB2b) {
      b2bCount++
      b2bValue = round2(b2bValue + orderGross)
    } else if (isB2cl) {
      b2clCount++
      b2clValue = round2(b2clValue + orderGross)
    } else {
      b2csCount++
      b2csValue = round2(b2csValue + orderGross)
    }

    for (const line of lineEntries) {
      grossTurnover = round2(grossTurnover + line.grossTotal)
      if (line.rate === 0) {
        exemptTurnover = round2(exemptTurnover + line.taxableValue)
      } else {
        taxableTurnover = round2(taxableTurnover + line.taxableValue)
      }
      totalCgst = round2(totalCgst + line.cgst)
      totalSgst = round2(totalSgst + line.sgst)
      totalIgst = round2(totalIgst + line.igst)

      // Group by rate inside this order (for B2B / B2CL rate-wise GST filing rows)
      const rg = orderRateGroups.get(line.rate) || {
        rate: line.rate,
        taxableValue: 0,
        igst: 0,
        cgst: 0,
        sgst: 0,
        gross: 0,
      }
      rg.taxableValue = round2(rg.taxableValue + line.taxableValue)
      rg.igst = round2(rg.igst + line.igst)
      rg.cgst = round2(rg.cgst + line.cgst)
      rg.sgst = round2(rg.sgst + line.sgst)
      rg.gross = round2(rg.gross + line.grossTotal)
      orderRateGroups.set(line.rate, rg)

      // HSN Summary aggregation (Table 12)
      const hsnKey = `${line.hsn}__${line.uqc}__${line.rate}`
      const existingHsn = hsnMap.get(hsnKey) || {
        hsn: line.hsn,
        description: line.hsnDesc,
        uqc: line.uqc,
        rate: line.rate,
        totalQty: 0,
        totalValue: 0,
        taxableValue: 0,
        igst: 0,
        cgst: 0,
        sgst: 0,
        cess: 0,
      }
      existingHsn.totalQty += line.qty
      existingHsn.totalValue = round2(existingHsn.totalValue + line.grossTotal)
      existingHsn.taxableValue = round2(existingHsn.taxableValue + line.taxableValue)
      existingHsn.igst = round2(existingHsn.igst + line.igst)
      existingHsn.cgst = round2(existingHsn.cgst + line.cgst)
      existingHsn.sgst = round2(existingHsn.sgst + line.sgst)
      hsnMap.set(hsnKey, existingHsn)
    }

    // Push into GSTR-1 Tables (B2B / B2CL / B2CS)
    for (const rg of Array.from(orderRateGroups.values())) {
      if (isB2b) {
        b2bList.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          invoiceNo,
          invoiceDate,
          buyerGstin: buyerGstinRaw,
          buyerName: order.customerName,
          pos: pos.posLabel,
          posCode: pos.code,
          reverseCharge: 'N',
          invoiceType: 'Regular B2B',
          invoiceValue: round2(orderGross),
          rate: rg.rate,
          taxableValue: rg.taxableValue,
          igst: rg.igst,
          cgst: rg.cgst,
          sgst: rg.sgst,
          cess: 0,
          status: order.status,
        })
      } else if (isB2cl) {
        b2clList.push({
          orderId: order.id,
          orderNumber: order.orderNumber,
          invoiceNo,
          invoiceDate,
          pos: pos.posLabel,
          posCode: pos.code,
          invoiceValue: round2(orderGross),
          rate: rg.rate,
          taxableValue: rg.taxableValue,
          igst: rg.igst,
          cess: 0,
        })
      } else {
        // B2CS aggregated by POS + Rate
        const b2csKey = `${pos.code}__${rg.rate}`
        const existingB2cs = b2csMap.get(b2csKey) || {
          type: 'OE',
          pos: pos.posLabel,
          posCode: pos.code,
          supplyType,
          rate: rg.rate,
          taxableValue: 0,
          igst: 0,
          cgst: 0,
          sgst: 0,
          cess: 0,
          grossValue: 0,
          orderCount: 0,
        }
        existingB2cs.taxableValue = round2(existingB2cs.taxableValue + rg.taxableValue)
        existingB2cs.igst = round2(existingB2cs.igst + rg.igst)
        existingB2cs.cgst = round2(existingB2cs.cgst + rg.cgst)
        existingB2cs.sgst = round2(existingB2cs.sgst + rg.sgst)
        existingB2cs.grossValue = round2(existingB2cs.grossValue + rg.gross)
        existingB2cs.orderCount += 1
        b2csMap.set(b2csKey, existingB2cs)

        // GSTR-3B Table 3.2: Inter-state supplies to unregistered persons (only taxable > 0%)
        if (isInterState && rg.rate > 0) {
          const t32 = table32Map.get(pos.code) || {
            pos: pos.posLabel,
            posCode: pos.code,
            taxableValue: 0,
            igst: 0,
          }
          t32.taxableValue = round2(t32.taxableValue + rg.taxableValue)
          t32.igst = round2(t32.igst + rg.igst)
          table32Map.set(pos.code, t32)
        }
      }
    }
  }

  const b2csList = Array.from(b2csMap.values()).sort(
    (a, b) => a.posCode.localeCompare(b.posCode) || a.rate - b.rate
  )
  const hsnList = Array.from(hsnMap.values()).sort(
    (a, b) => a.hsn.localeCompare(b.hsn) || a.rate - b.rate
  )
  const table32List = Array.from(table32Map.values()).sort((a, b) =>
    a.posCode.localeCompare(b.posCode)
  )

  const totalOutputTax = round2(totalCgst + totalSgst + totalIgst + totalCess)

  const docsSummary = [
    {
      docType: 'Invoices for outward supply',
      srNoFrom: allInvoiceNos.length > 0 ? allInvoiceNos[allInvoiceNos.length - 1] : '-',
      srNoTo: allInvoiceNos.length > 0 ? allInvoiceNos[0] : '-',
      totalNumber: allInvoiceNos.length,
      cancelled: cancelledOrdersCount,
      netIssued: Math.max(0, allInvoiceNos.length - cancelledOrdersCount),
    },
  ]

  // Build Official GSTN GSTR-1 Offline Utility JSON structure
  const b2bByGstin = new Map<string, GstB2bRow[]>()
  for (const row of b2bList) {
    const arr = b2bByGstin.get(row.buyerGstin) || []
    arr.push(row)
    b2bByGstin.set(row.buyerGstin, arr)
  }

  const gstnB2b = Array.from(b2bByGstin.entries()).map(([ctin, rows]) => {
    const byInv = new Map<string, GstB2bRow[]>()
    for (const r of rows) {
      const list = byInv.get(r.invoiceNo) || []
      list.push(r)
      byInv.set(r.invoiceNo, list)
    }
    return {
      ctin,
      inv: Array.from(byInv.entries()).map(([inum, invRows]) => ({
        inum,
        idt: invRows[0].invoiceDate,
        val: invRows[0].invoiceValue,
        pos: invRows[0].posCode,
        rchrg: 'N',
        inv_typ: 'R',
        itms: invRows.map((ir, idx) => ({
          num: idx + 1,
          itm_det: {
            rt: ir.rate,
            txval: ir.taxableValue,
            iamt: ir.igst,
            camt: ir.cgst,
            samt: ir.sgst,
            csamt: 0,
          },
        })),
      })),
    }
  })

  const gstnJson = {
    gstin: sellerGstin,
    fp: filingPeriodMMYYYY,
    version: 'GST3.1.4',
    hash: 'hash',
    b2b: gstnB2b,
    b2cl: Array.from(
      b2clList.reduce((acc, r) => {
        const list = acc.get(r.posCode) || []
        list.push({
          inum: r.invoiceNo,
          idt: r.invoiceDate,
          val: r.invoiceValue,
          itms: [
            {
              num: 1,
              itm_det: { rt: r.rate, txval: r.taxableValue, iamt: r.igst, csamt: 0 },
            },
          ],
        })
        acc.set(r.posCode, list)
        return acc
      }, new Map<string, any[]>())
    ).map(([pos, inv]) => ({ pos, inv })),
    b2cs: b2csList.map((r) => ({
      sply_ty: r.supplyType === 'Inter-State' ? 'INTER' : 'INTRA',
      rt: r.rate,
      typ: r.type,
      pos: r.posCode,
      txval: r.taxableValue,
      iamt: r.igst,
      camt: r.cgst,
      samt: r.sgst,
      csamt: 0,
    })),
    hsn: {
      data: hsnList.map((h, i) => ({
        num: i + 1,
        hsn_sc: h.hsn,
        desc: h.description,
        uqc: h.uqc.split('-')[0],
        qty: h.totalQty,
        rt: h.rate,
        txval: h.taxableValue,
        iamt: h.igst,
        camt: h.cgst,
        samt: h.sgst,
        csamt: 0,
      })),
    },
    doc_issue: {
      doc_det: docsSummary.map((d, idx) => ({
        doc_num: idx + 1,
        docs: [
          {
            num: 1,
            from: d.srNoFrom,
            to: d.srNoTo,
            totnum: d.totalNumber,
            cancel: d.cancelled,
            net_issue: d.netIssued,
          },
        ],
      })),
    },
  }

  // GSTR-3B Tables
  const gstr3bTable31 = [
    {
      section: '3.1(a)',
      natureOfSupplies: 'Outward taxable supplies (other than zero rated, nil rated and exempted)',
      taxableValue: taxableTurnover,
      igst: totalIgst,
      cgst: totalCgst,
      sgst: totalSgst,
      cess: totalCess,
    },
    {
      section: '3.1(b)',
      natureOfSupplies: 'Outward taxable supplies (zero rated)',
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
    },
    {
      section: '3.1(c)',
      natureOfSupplies: 'Other outward supplies (Nil rated, exempted)',
      taxableValue: exemptTurnover,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
    },
    {
      section: '3.1(d)',
      natureOfSupplies: 'Inward supplies (liable to reverse charge)',
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
    },
    {
      section: '3.1(e)',
      natureOfSupplies: 'Non-GST outward supplies',
      taxableValue: 0,
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
    },
  ]

  const gstr3bTable61 = [
    {
      description: 'Other than reverse charge (Output GST)',
      igst: totalIgst,
      cgst: totalCgst,
      sgst: totalSgst,
      cess: totalCess,
      total: totalOutputTax,
    },
    {
      description: 'Reverse charge (Inward supplies)',
      igst: 0,
      cgst: 0,
      sgst: 0,
      cess: 0,
      total: 0,
    },
  ]

  return {
    meta: {
      sellerName: 'DRS TRADERS',
      sellerGstin,
      sellerStateCode,
      sellerStateName: sellerState.name,
      periodLabel,
      filingPeriodMMYYYY,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      totalOrdersFetched: orders.length,
      activeOrdersCount,
      cancelledOrdersCount,
      generatedAt: new Date().toISOString(),
    },
    summary: {
      grossTurnover,
      taxableTurnover,
      exemptTurnover,
      totalOutputTax,
      totalCgst,
      totalSgst,
      totalIgst,
      totalCess,
      totalShippingFee,
      totalDiscount,
      b2bCount,
      b2bValue,
      b2clCount,
      b2clValue,
      b2csCount,
      b2csValue,
      cancelledValue,
    },
    gstr1: {
      b2b: b2bList,
      b2cl: b2clList,
      b2cs: b2csList,
      hsn: hsnList,
      docs: docsSummary,
      cancelled: cancelledLedger,
      gstnJson,
    },
    gstr3b: {
      table31: gstr3bTable31,
      table32: table32List,
      table61: gstr3bTable61,
    },
    mtrLedger,
  }
}
