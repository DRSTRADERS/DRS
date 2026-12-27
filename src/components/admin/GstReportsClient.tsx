'use client'

import { useState, useEffect, useMemo, useCallback } from 'react'
import Link from 'next/link'
import Papa from 'papaparse'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  FileSpreadsheet,
  FileJson,
  FileText,
  Download,
  Loader2,
  Calendar,
  Building2,
  TrendingUp,
  Receipt,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Info,
  ExternalLink,
  Calculator,
  BookOpen,
  ArrowRight,
  RefreshCw,
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import type { GstReportResult } from '@/lib/gst'

type PeriodType = 'month' | 'quarter' | 'fy' | 'custom' | 'all'
type MainTab = 'gstr1' | 'gstr3b' | 'mtr' | 'guide'
type Gstr1SubTab = 'b2cs' | 'b2b' | 'b2cl' | 'hsn' | 'docs' | 'cancelled'

function formatInr(val: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(val || 0)
}

function formatPdfRs(val: number): string {
  return `Rs. ${(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function downloadBlob(content: string | Blob, filename: string, mimeType: string) {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

function downloadCsv(rows: Record<string, any>[], filename: string) {
  const csv = Papa.unparse(rows)
  // UTF-8 BOM so Microsoft Excel parses Rupee & special characters properly
  downloadBlob('\uFEFF' + csv, filename, 'text/csv;charset=utf-8;')
}

function getIstTodayParts() {
  const iso = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
  const [yStr, mStr, dStr] = iso.split('-')
  return {
    iso,
    year: Number(yStr),
    monthIndex: Number(mStr) - 1,
    monthStr: `${yStr}-${mStr}`,
    monthStartIso: `${yStr}-${mStr}-01`,
    day: Number(dStr),
  }
}

export default function GstReportsClient({ initialGstin }: { initialGstin?: string }) {
  const ist = getIstTodayParts()
  const defaultFyStart = ist.monthIndex < 3 ? ist.year - 1 : ist.year

  const [periodType, setPeriodType] = useState<PeriodType>('month')
  const [month, setMonth] = useState(ist.monthStr)
  const [fyStartYear, setFyStartYear] = useState(String(defaultFyStart))
  const [quarter, setQuarter] = useState<'Q1' | 'Q2' | 'Q3' | 'Q4'>(() => {
    const m = ist.monthIndex
    if (m >= 3 && m <= 5) return 'Q1'
    if (m >= 6 && m <= 8) return 'Q2'
    if (m >= 9 && m <= 11) return 'Q3'
    return 'Q4'
  })
  const [startDate, setStartDate] = useState(ist.monthStartIso)
  const [endDate, setEndDate] = useState(ist.iso)
  const [statusFilter, setStatusFilter] = useState<'valid' | 'delivered' | 'all'>('valid')
  const [includeShippingInTax, setIncludeShippingInTax] = useState(true)

  const [mainTab, setMainTab] = useState<MainTab>('gstr1')
  const [gstr1SubTab, setGstr1SubTab] = useState<Gstr1SubTab>('b2cs')

  const [report, setReport] = useState<GstReportResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // MTR Ledger Search & Filters
  const [mtrSearch, setMtrSearch] = useState('')
  const [mtrTypeFilter, setMtrTypeFilter] = useState<'ALL' | 'B2B' | 'B2CS' | 'B2CL' | 'Cancel'>('ALL')
  const [mtrSupplyFilter, setMtrSupplyFilter] = useState<'ALL' | 'Intra-State' | 'Inter-State'>('ALL')

  // Interactive ITC Input Calculator for GSTR-3B Section 4 & 6.1
  const [itcIgst, setItcIgst] = useState<string>('0')
  const [itcCgst, setItcCgst] = useState<string>('0')
  const [itcSgst, setItcSgst] = useState<string>('0')

  const fetchReport = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({
        periodType,
        month,
        fyStartYear,
        quarter,
        startDate,
        endDate,
        statusFilter,
        includeShippingInTax: String(includeShippingInTax),
      })
      const res = await fetch(`/api/admin/gst-reports?${params.toString()}`, {
        credentials: 'include',
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to load GST reports')
      setReport(data.report)
    } catch (err: any) {
      setError(err?.message || 'Unable to generate GST report')
    } finally {
      setLoading(false)
    }
  }, [periodType, month, fyStartYear, quarter, startDate, endDate, statusFilter, includeShippingInTax])

  useEffect(() => {
    fetchReport()
  }, [fetchReport])

  const filteredMtr = useMemo(() => {
    if (!report) return []
    const q = mtrSearch.trim().toLowerCase()
    return report.mtrLedger.filter((row) => {
      if (mtrTypeFilter !== 'ALL' && row.transactionType !== mtrTypeFilter) return false
      if (mtrSupplyFilter !== 'ALL' && row.supplyType !== mtrSupplyFilter) return false
      if (!q) return true
      return (
        row.orderNumber.toLowerCase().includes(q) ||
        row.invoiceNo.toLowerCase().includes(q) ||
        row.customerName.toLowerCase().includes(q) ||
        row.buyerGstin.toLowerCase().includes(q) ||
        row.pos.toLowerCase().includes(q) ||
        row.hsn.toLowerCase().includes(q) ||
        row.itemTitle.toLowerCase().includes(q)
      )
    })
  }, [report, mtrSearch, mtrTypeFilter, mtrSupplyFilter])

  // GSTR-3B Net Tax Payable calculation with Input Tax Credit (ITC)
  const itcCalc = useMemo(() => {
    const igstOut = report?.summary.totalIgst || 0
    const cgstOut = report?.summary.totalCgst || 0
    const sgstOut = report?.summary.totalSgst || 0
    const igstIn = Math.max(0, parseFloat(itcIgst) || 0)
    const cgstIn = Math.max(0, parseFloat(itcCgst) || 0)
    const sgstIn = Math.max(0, parseFloat(itcSgst) || 0)

    const netIgst = Math.max(0, igstOut - igstIn)
    const netCgst = Math.max(0, cgstOut - cgstIn)
    const netSgst = Math.max(0, sgstOut - sgstIn)
    return {
      igstIn,
      cgstIn,
      sgstIn,
      totalItc: igstIn + cgstIn + sgstIn,
      netIgst,
      netCgst,
      netSgst,
      netTotalCashPayable: netIgst + netCgst + netSgst,
    }
  }, [report, itcIgst, itcCgst, itcSgst])

  // --- EXPORT HANDLERS ---
  const handleDownloadGstr1Json = () => {
    if (!report) return
    const fname = `GSTR1_${report.meta.sellerGstin}_${report.meta.filingPeriodMMYYYY}.json`
    downloadBlob(JSON.stringify(report.gstr1.gstnJson, null, 2), fname, 'application/json')
  }

  const handleDownloadMtrCsv = () => {
    if (!report) return
    const rows = report.mtrLedger.map((r) => ({
      'Invoice Number': r.invoiceNo,
      'Invoice Date': r.invoiceDate,
      'Order ID': r.orderNumber,
      'Order Status': r.orderStatus,
      'Transaction Type': r.transactionType,
      'Payment Mode': r.paymentMode.toUpperCase(),
      'Payment Status': r.paymentStatus,
      'Buyer Name': r.customerName,
      'Customer GSTIN': r.buyerGstin || 'Unregistered',
      'Ship To City': r.shipToCity,
      'Ship To State': r.shipToState,
      'Place of Supply': r.pos,
      'Supply Type': r.supplyType,
      'SKU': r.sku,
      'Item Description': r.itemTitle,
      'HSN/SAC': r.hsn,
      'UQC': r.uqc,
      'Quantity': r.qty,
      'Taxable Value (INR)': r.taxableValue.toFixed(2),
      'GST Rate (%)': r.rate,
      'CGST Rate (%)': r.cgstRate,
      'CGST Amount (INR)': r.cgstAmount.toFixed(2),
      'SGST Rate (%)': r.sgstRate,
      'SGST Amount (INR)': r.sgstAmount.toFixed(2),
      'IGST Rate (%)': r.igstRate,
      'IGST Amount (INR)': r.igstAmount.toFixed(2),
      'Total Tax (INR)': r.totalTax.toFixed(2),
      'Invoice Total (INR)': r.grossTotal.toFixed(2),
    }))
    downloadCsv(rows, `MTR_Tax_Ledger_${report.meta.sellerGstin}_${report.meta.filingPeriodMMYYYY}.csv`)
  }

  const handleDownloadGstr1SheetCsv = (sheet: Gstr1SubTab) => {
    if (!report) return
    const suffix = `${report.meta.sellerGstin}_${report.meta.filingPeriodMMYYYY}.csv`

    if (sheet === 'b2b') {
      const rows = report.gstr1.b2b.map((r) => ({
        'GSTIN/UIN of Recipient': r.buyerGstin,
        'Receiver Name': r.buyerName,
        'Invoice Number': r.invoiceNo,
        'Invoice date': r.invoiceDate,
        'Invoice Value': r.invoiceValue.toFixed(2),
        'Place Of Supply': r.pos,
        'Reverse Charge': r.reverseCharge,
        'Invoice Type': r.invoiceType,
        'Rate': r.rate,
        'Taxable Value': r.taxableValue.toFixed(2),
        'Integrated Tax': r.igst.toFixed(2),
        'Central Tax': r.cgst.toFixed(2),
        'State/UT Tax': r.sgst.toFixed(2),
        'Cess Amount': r.cess.toFixed(2),
      }))
      downloadCsv(rows.length ? rows : [{ Note: 'No B2B Invoices in period' }], `GSTR1_B2B_${suffix}`)
    } else if (sheet === 'b2cs') {
      const rows = report.gstr1.b2cs.map((r) => ({
        'Type': r.type,
        'Place Of Supply': r.pos,
        'Supply Type': r.supplyType,
        'Rate': r.rate,
        'Taxable Value': r.taxableValue.toFixed(2),
        'Integrated Tax': r.igst.toFixed(2),
        'Central Tax': r.cgst.toFixed(2),
        'State/UT Tax': r.sgst.toFixed(2),
        'Cess Amount': r.cess.toFixed(2),
        'Gross Value': r.grossValue.toFixed(2),
        'Orders Count': r.orderCount,
      }))
      downloadCsv(rows.length ? rows : [{ Note: 'No B2CS Supplies in period' }], `GSTR1_B2CS_${suffix}`)
    } else if (sheet === 'b2cl') {
      const rows = report.gstr1.b2cl.map((r) => ({
        'Invoice Number': r.invoiceNo,
        'Invoice date': r.invoiceDate,
        'Invoice Value': r.invoiceValue.toFixed(2),
        'Place Of Supply': r.pos,
        'Rate': r.rate,
        'Taxable Value': r.taxableValue.toFixed(2),
        'Integrated Tax': r.igst.toFixed(2),
        'Cess Amount': r.cess.toFixed(2),
      }))
      downloadCsv(rows.length ? rows : [{ Note: 'No B2CL Invoices > 2.5L in period' }], `GSTR1_B2CL_${suffix}`)
    } else if (sheet === 'hsn') {
      const rows = report.gstr1.hsn.map((h) => ({
        'HSN': h.hsn,
        'Description': h.description,
        'UQC': h.uqc,
        'Total Quantity': h.totalQty,
        'Total Value': h.totalValue.toFixed(2),
        'Rate': h.rate,
        'Taxable Value': h.taxableValue.toFixed(2),
        'Integrated Tax Amount': h.igst.toFixed(2),
        'Central Tax Amount': h.cgst.toFixed(2),
        'State/UT Tax Amount': h.sgst.toFixed(2),
        'Cess Amount': h.cess.toFixed(2),
      }))
      downloadCsv(rows.length ? rows : [{ Note: 'No HSN summary records in period' }], `GSTR1_HSN_${suffix}`)
    } else if (sheet === 'docs') {
      const rows = report.gstr1.docs.map((d) => ({
        'Nature of Document': d.docType,
        'Sr. No. From': d.srNoFrom,
        'Sr. No. To': d.srNoTo,
        'Total Number': d.totalNumber,
        'Cancelled': d.cancelled,
        'Net Issued': d.netIssued,
      }))
      downloadCsv(rows, `GSTR1_Docs_${suffix}`)
    } else {
      const rows = report.gstr1.cancelled.map((r) => ({
        'Order ID': r.orderNumber,
        'Invoice No': r.invoiceNo,
        'Date': r.invoiceDate,
        'Customer': r.customerName,
        'Item': r.itemTitle,
        'Gross Amount': r.grossTotal.toFixed(2),
      }))
      downloadCsv(rows.length ? rows : [{ Note: 'No cancelled orders in period' }], `GSTR1_Cancelled_${suffix}`)
    }
  }

  const handleDownloadGstr3bCsv = () => {
    if (!report) return
    const rows = [
      ...report.gstr3b.table31.map((r) => ({
        'GSTR-3B Section': r.section,
        'Nature of Supplies': r.natureOfSupplies,
        'Taxable Value (INR)': r.taxableValue.toFixed(2),
        'Integrated Tax / IGST (INR)': r.igst.toFixed(2),
        'Central Tax / CGST (INR)': r.cgst.toFixed(2),
        'State/UT Tax / SGST (INR)': r.sgst.toFixed(2),
        'Cess (INR)': r.cess.toFixed(2),
      })),
      {},
      { 'GSTR-3B Section': 'Table 3.2', 'Nature of Supplies': 'Inter-State Supplies to Unregistered Persons (By State)' },
      ...report.gstr3b.table32.map((r) => ({
        'GSTR-3B Section': '3.2 POS',
        'Nature of Supplies': r.pos,
        'Taxable Value (INR)': r.taxableValue.toFixed(2),
        'Integrated Tax / IGST (INR)': r.igst.toFixed(2),
      })),
    ]
    downloadCsv(rows, `GSTR3B_Summary_${report.meta.sellerGstin}_${report.meta.filingPeriodMMYYYY}.csv`)
  }

  const handleDownloadPdfStatement = () => {
    if (!report) return
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })

    // Header Banner
    doc.setFillColor(59, 7, 100) // Deep Royal Purple matching DRS TRADERS
    doc.rect(0, 0, 210, 32, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(18)
    doc.setFont('helvetica', 'bold')
    doc.text('DRS TRADERS — GST TAX REPORT (GSTR-1 & GSTR-3B)', 14, 14)
    doc.setFontSize(9.5)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `GSTIN: ${report.meta.sellerGstin}  |  Home State: ${report.meta.sellerStateCode}-${report.meta.sellerStateName}  |  Period: ${report.meta.periodLabel}`,
      14,
      22
    )
    doc.text(
      `Active Orders: ${report.meta.activeOrdersCount}  |  Cancelled: ${report.meta.cancelledOrdersCount}  |  Generated: ${new Date().toLocaleString('en-IN')}`,
      14,
      27.5
    )

    // Section 1: Executive Summary
    doc.setTextColor(20, 20, 20)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('1. Executive Tax Summary', 14, 41)

    autoTable(doc, {
      startY: 44,
      theme: 'grid',
      headStyles: { fillColor: [88, 28, 135], fontSize: 9 },
      bodyStyles: { fontSize: 9 },
      head: [['Metric', 'Taxable / Value', 'CGST', 'SGST', 'IGST', 'Total Tax']],
      body: [
        [
          'Total Outward Supplies (Net)',
          formatPdfRs(report.summary.taxableTurnover),
          formatPdfRs(report.summary.totalCgst),
          formatPdfRs(report.summary.totalSgst),
          formatPdfRs(report.summary.totalIgst),
          formatPdfRs(report.summary.totalOutputTax),
        ],
        [
          'Nil-Rated / Exempt Supplies',
          formatPdfRs(report.summary.exemptTurnover),
          'Rs. 0.00',
          'Rs. 0.00',
          'Rs. 0.00',
          'Rs. 0.00',
        ],
        [
          `Gross Invoice Value (${report.meta.activeOrdersCount} Orders)`,
          formatPdfRs(report.summary.grossTurnover),
          '-',
          '-',
          '-',
          '-',
        ],
      ],
    })

    // Section 2: GSTR-3B Table 3.1
    const yAfterSummary = (doc as any).lastAutoTable.finalY + 8
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('2. GSTR-3B (GSTR-3) Summary — Table 3.1 Outward Supplies', 14, yAfterSummary)

    autoTable(doc, {
      startY: yAfterSummary + 3,
      theme: 'grid',
      headStyles: { fillColor: [6, 95, 70], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      head: [['Sec', 'Nature of Supplies', 'Taxable Value', 'IGST', 'CGST', 'SGST']],
      body: report.gstr3b.table31.map((r) => [
        r.section,
        r.natureOfSupplies,
        formatPdfRs(r.taxableValue),
        formatPdfRs(r.igst),
        formatPdfRs(r.cgst),
        formatPdfRs(r.sgst),
      ]),
    })

    // Section 3: GSTR-1 B2CS State-wise Breakdown
    const yAfter31 = (doc as any).lastAutoTable.finalY + 8
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('3. GSTR-1 Table 7 (B2CS) — Place of Supply Breakdown', 14, yAfter31)

    autoTable(doc, {
      startY: yAfter31 + 3,
      theme: 'grid',
      headStyles: { fillColor: [30, 58, 138], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      head: [['Place of Supply', 'Type', 'Rate', 'Taxable Value', 'CGST', 'SGST', 'IGST']],
      body:
        report.gstr1.b2cs.length > 0
          ? report.gstr1.b2cs.map((r) => [
              r.pos,
              r.supplyType,
              `${r.rate}%`,
              formatPdfRs(r.taxableValue),
              formatPdfRs(r.cgst),
              formatPdfRs(r.sgst),
              formatPdfRs(r.igst),
            ])
          : [['No B2CS records in selected period', '-', '-', '-', '-', '-', '-']],
    })

    // Section 4: GSTR-1 Table 12 HSN Summary
    const yAfterB2cs = (doc as any).lastAutoTable.finalY + 8
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('4. GSTR-1 Table 12 — HSN-Wise Summary', 14, yAfterB2cs)

    autoTable(doc, {
      startY: yAfterB2cs + 3,
      theme: 'grid',
      headStyles: { fillColor: [180, 83, 9], fontSize: 8.5 },
      bodyStyles: { fontSize: 8.5 },
      head: [['HSN', 'Description', 'Qty', 'Rate', 'Taxable Value', 'Total Tax', 'Total Value']],
      body:
        report.gstr1.hsn.length > 0
          ? report.gstr1.hsn.map((h) => [
              h.hsn,
              h.description,
              `${h.totalQty} ${h.uqc.split('-')[0]}`,
              `${h.rate}%`,
              formatPdfRs(h.taxableValue),
              formatPdfRs(h.cgst + h.sgst + h.igst),
              formatPdfRs(h.totalValue),
            ])
          : [['No HSN records in selected period', '-', '-', '-', '-', '-', '-']],
    })

    doc.save(`DRS_TRADERS_GSTR1_GSTR3B_${report.meta.sellerGstin}_${report.meta.filingPeriodMMYYYY}.pdf`)
  }

  return (
    <div className="space-y-6 pb-16">
      {/* Top Seller GST Compliance Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#1b0b24] via-[#2e1042] to-[#122620] p-6 sm:p-7 text-white shadow-xl border border-purple-500/20">
        <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 border border-amber-400/40 text-amber-200 text-xs font-bold uppercase tracking-wider">
                <Receipt className="w-3.5 h-3.5" />
                GST Tax Document Library
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-200 text-xs font-mono font-bold">
                <Building2 className="w-3.5 h-3.5" />
                GSTIN: {report?.meta.sellerGstin || initialGstin || '33HVZPM3036F1Z7'}
              </span>
              <span className="text-xs text-purple-200/80 font-medium">
                · Home State: {report?.meta.sellerStateCode || '33'}-{report?.meta.sellerStateName || 'Tamil Nadu'}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              GSTR-1 & GSTR-3B (GSTR-3) Tax Reports
            </h2>
            <p className="text-xs sm:text-sm text-purple-100/75 mt-1 max-w-2xl">
              Amazon & Flipkart Seller-grade GST filing center. Auto-splits CGST + SGST (Intra-State TN) and IGST (Inter-State), summarizes HSN codes, generates GSTN Offline JSON, and builds Merchant Tax Reports (MTR).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={handleDownloadGstr1Json}
              disabled={!report || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-xs shadow-lg transition-all disabled:opacity-50"
              title="Download official GST Portal GSTR-1 JSON format"
            >
              <FileJson className="w-4 h-4" />
              <span>GSTR-1 JSON</span>
            </button>
            <button
              onClick={handleDownloadMtrCsv}
              disabled={!report || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs border border-white/25 backdrop-blur-md transition-all disabled:opacity-50"
              title="Download Amazon MTR / Flipkart style itemized CSV"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              <span>MTR Sales CSV</span>
            </button>
            <button
              onClick={handleDownloadPdfStatement}
              disabled={!report || loading}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white text-stone-900 hover:bg-stone-100 font-bold text-xs shadow-md transition-all disabled:opacity-50"
              title="Download CA-ready GSTR-1 & GSTR-3B PDF summary"
            >
              <FileText className="w-4 h-4 text-purple-700" />
              <span>CA PDF Statement</span>
            </button>
          </div>
        </div>
      </div>

      {/* Period & Filter Control Dock */}
      <div className="rounded-3xl bg-white/85 backdrop-blur-xl border border-white/80 p-5 shadow-sm shadow-purple-950/5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Quick Period Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400 mr-1 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-purple-600" />
              Period:
            </span>
            {[
              { id: 'month', label: 'Monthly Return' },
              { id: 'quarter', label: 'Quarterly (QRMP)' },
              { id: 'fy', label: 'Financial Year' },
              { id: 'custom', label: 'Custom Range' },
              { id: 'all', label: 'All Time' },
            ].map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPeriodType(p.id as PeriodType)}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                  periodType === p.id
                    ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/20'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Period Parameters */}
          <div className="flex flex-wrap items-center gap-2.5">
            {periodType === 'month' && (
              <input
                type="month"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500/20"
              />
            )}

            {periodType === 'quarter' && (
              <>
                <select
                  value={fyStartYear}
                  onChange={(e) => setFyStartYear(e.target.value)}
                  className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800"
                >
                  {[defaultFyStart - 1, defaultFyStart, defaultFyStart + 1].map((y) => (
                    <option key={y} value={y}>
                      FY {y}-{String(y + 1).slice(-2)}
                    </option>
                  ))}
                </select>
                <select
                  value={quarter}
                  onChange={(e) => setQuarter(e.target.value as any)}
                  className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800"
                >
                  <option value="Q1">Q1 (Apr - Jun)</option>
                  <option value="Q2">Q2 (Jul - Sep)</option>
                  <option value="Q3">Q3 (Oct - Dec)</option>
                  <option value="Q4">Q4 (Jan - Mar)</option>
                </select>
              </>
            )}

            {periodType === 'fy' && (
              <select
                value={fyStartYear}
                onChange={(e) => setFyStartYear(e.target.value)}
                className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800"
              >
                {[defaultFyStart - 2, defaultFyStart - 1, defaultFyStart, defaultFyStart + 1].map((y) => (
                  <option key={y} value={y}>
                    FY {y}-{String(y + 1).slice(-2)} (Apr {y} – Mar {y + 1})
                  </option>
                ))}
              </select>
            )}

            {periodType === 'custom' && (
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="px-3 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800"
                />
                <span className="text-xs text-gray-400 font-bold">to</span>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="px-3 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-bold text-gray-800"
                />
              </div>
            )}

            {/* Order Status Scope */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
              title="Order Status Scope"
            >
              <option value="valid">Active Orders (Excl. Cancelled)</option>
              <option value="delivered">Delivered Orders Only</option>
              <option value="all">All Orders (Show Cancelled in MTR)</option>
            </select>

            {/* Shipping Tax Treatment */}
            <select
              value={includeShippingInTax ? 'included' : 'sac'}
              onChange={(e) => setIncludeShippingInTax(e.target.value === 'included')}
              className="px-3.5 py-2 rounded-2xl border border-gray-200 bg-white text-xs font-semibold text-gray-700"
              title="Shipping Tax Calculation Mode"
            >
              <option value="included">Shipping Bundled in Item Tax</option>
              <option value="sac">Separate Shipping SAC 996812 (18%)</option>
            </select>

            <button
              type="button"
              onClick={fetchReport}
              className="p-2 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200/70 transition-colors"
              title="Refresh Report"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-gray-700">Selected Filing Period:</span>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-50 text-purple-800 font-bold border border-purple-200/60">
              {report?.meta.periodLabel || 'Loading...'}
            </span>
            {report && (
              <span>
                ({report.meta.activeOrdersCount} active invoices · {report.meta.cancelledOrdersCount} cancelled)
              </span>
            )}
          </div>
          <Link
            href="/admin/settings"
            className="text-purple-700 hover:underline font-semibold inline-flex items-center gap-1"
          >
            <span>Configure Store GSTIN</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {/* Loading / Error State */}
      {loading && !report ? (
        <div className="rounded-3xl bg-white/80 p-16 flex flex-col items-center justify-center gap-3 shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-purple-700" />
          <p className="text-sm font-medium text-gray-500">Computing GSTR-1 & GSTR-3B tax ledgers...</p>
        </div>
      ) : error ? (
        <div className="rounded-3xl bg-rose-50 border border-rose-200 p-6 text-rose-800 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <div>
            <p className="font-bold text-sm">Failed to load GST reports</p>
            <p className="text-xs">{error}</p>
          </div>
        </div>
      ) : report ? (
        <>
          {/* Empty Period Notice with Quick Switch to All Time */}
          {report.meta.totalOrdersFetched === 0 && periodType !== 'all' && (
            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm">
                <Info className="w-5 h-5 text-amber-600 flex-shrink-0" />
                <span>
                  No orders were placed in <strong>{report.meta.periodLabel}</strong>. Switch to{' '}
                  <strong>All Time</strong> or another month to inspect historical GST figures.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPeriodType('all')}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold flex-shrink-0 transition-colors"
              >
                View All Time Orders
              </button>
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-3xl bg-white/90 border border-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Taxable Value (Outward)</p>
              <p className="text-2xl font-display font-bold text-gray-900 mt-1">
                {formatInr(report.summary.taxableTurnover)}
              </p>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Exempt / Nil Rated: <span className="font-semibold text-gray-700">{formatInr(report.summary.exemptTurnover)}</span>
              </p>
            </div>

            <div className="rounded-3xl bg-white/90 border border-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Output GST</p>
              <p className="text-2xl font-display font-bold text-purple-800 mt-1">
                {formatInr(report.summary.totalOutputTax)}
              </p>
              <div className="flex flex-wrap gap-1.5 mt-1.5 text-[10px] font-bold">
                <span className="px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-100">
                  CGST: {formatInr(report.summary.totalCgst)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-pink-50 text-pink-700 border border-pink-100">
                  SGST: {formatInr(report.summary.totalSgst)}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                  IGST: {formatInr(report.summary.totalIgst)}
                </span>
              </div>
            </div>

            <div className="rounded-3xl bg-white/90 border border-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Gross Invoice Turnover</p>
              <p className="text-2xl font-display font-bold text-emerald-700 mt-1">
                {formatInr(report.summary.grossTurnover)}
              </p>
              <p className="text-[11px] text-gray-500 mt-1.5">
                Across <span className="font-semibold text-gray-800">{report.meta.activeOrdersCount}</span> active orders
              </p>
            </div>

            <div className="rounded-3xl bg-white/90 border border-white p-5 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">B2B vs B2C Split</p>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-xl font-display font-bold text-gray-900">{report.summary.b2bCount} B2B</span>
                <span className="text-xs text-gray-400">·</span>
                <span className="text-xl font-display font-bold text-gray-900">{report.summary.b2csCount + report.summary.b2clCount} B2C</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1.5">
                B2B: {formatInr(report.summary.b2bValue)} · Cancelled: {report.meta.cancelledOrdersCount}
              </p>
            </div>
          </div>

          {/* Primary Report Navigation Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto bg-white/80 p-2 rounded-3xl border border-white shadow-sm" style={{ scrollbarWidth: 'none' }}>
            {[
              { id: 'gstr1', label: 'GSTR-1 Return (Outward)', icon: FileSpreadsheet },
              { id: 'gstr3b', label: 'GSTR-3B / GSTR-3 Summary', icon: Calculator },
              { id: 'mtr', label: `Itemized Tax Ledger (MTR · ${report.mtrLedger.length})`, icon: TrendingUp },
              { id: 'guide', label: 'HSN Rules & Filing Guide', icon: BookOpen },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setMainTab(id as MainTab)}
                className={`flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all ${
                  mainTab === id
                    ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/20'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* ========================================================================= */}
          {/* TAB 1: GSTR-1 REPORT                                                      */}
          {/* ========================================================================= */}
          {mainTab === 'gstr1' && (
            <div className="space-y-5">
              {/* Sub-tabs for official GSTR-1 Tables */}
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 rounded-3xl p-4 border border-white shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  {[
                    { id: 'b2cs', label: `Table 7 · B2CS (${report.gstr1.b2cs.length})` },
                    { id: 'b2b', label: `Table 4 · B2B (${report.gstr1.b2b.length})` },
                    { id: 'b2cl', label: `Table 5 · B2CL >2.5L (${report.gstr1.b2cl.length})` },
                    { id: 'hsn', label: `Table 12 · HSN Summary (${report.gstr1.hsn.length})` },
                    { id: 'docs', label: `Table 13 · Docs Issued` },
                    { id: 'cancelled', label: `Cancelled (${report.meta.cancelledOrdersCount})` },
                  ].map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setGstr1SubTab(st.id as Gstr1SubTab)}
                      className={`px-3.5 py-2 rounded-2xl text-xs font-bold transition-all ${
                        gstr1SubTab === st.id
                          ? 'bg-purple-900 text-white shadow-sm'
                          : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadGstr1SheetCsv(gstr1SubTab)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download {gstr1SubTab.toUpperCase()} CSV</span>
                </button>
              </div>

              {/* Table Card */}
              <div className="rounded-3xl bg-white/90 border border-white shadow-xl shadow-purple-950/5 overflow-hidden">
                {gstr1SubTab === 'b2cs' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50/40 flex items-center justify-between">
                      <div>
                        <h3 className="font-display font-bold text-base text-gray-900">
                          Table 7 — B2C Small (Aggregated by Place of Supply & Rate)
                        </h3>
                        <p className="text-xs text-gray-500">
                          All B2C retail sales grouped by Customer State and GST Rate as required on gst.gov.in
                        </p>
                      </div>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Type</th>
                          <th className="p-4">Place of Supply</th>
                          <th className="p-4">Supply</th>
                          <th className="p-4 text-right">Rate</th>
                          <th className="p-4 text-right">Orders</th>
                          <th className="p-4 text-right">Taxable Value</th>
                          <th className="p-4 text-right">CGST</th>
                          <th className="p-4 text-right">SGST</th>
                          <th className="p-4 text-right">IGST</th>
                          <th className="p-4 text-right">Gross Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.b2cs.length === 0 ? (
                          <tr>
                            <td colSpan={10} className="p-10 text-center text-gray-400">
                              No B2CS outward supplies found for this period.
                            </td>
                          </tr>
                        ) : (
                          report.gstr1.b2cs.map((r, i) => (
                            <tr key={i} className="hover:bg-purple-50/20">
                              <td className="p-4 font-mono font-bold text-gray-700">{r.type}</td>
                              <td className="p-4 font-semibold text-gray-900">{r.pos}</td>
                              <td className="p-4">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                                    r.supplyType === 'Intra-State'
                                      ? 'bg-emerald-100 text-emerald-800'
                                      : 'bg-blue-100 text-blue-800'
                                  }`}
                                >
                                  {r.supplyType}
                                </span>
                              </td>
                              <td className="p-4 text-right font-bold">{r.rate}%</td>
                              <td className="p-4 text-right text-gray-600">{r.orderCount}</td>
                              <td className="p-4 text-right font-mono font-semibold">{formatInr(r.taxableValue)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.cgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.sgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.igst)}</td>
                              <td className="p-4 text-right font-mono font-bold text-gray-900">{formatInr(r.grossValue)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {gstr1SubTab === 'b2b' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50/40">
                      <h3 className="font-display font-bold text-base text-gray-900">
                        Table 4A — B2B Invoices (Registered Buyers with GSTIN)
                      </h3>
                      <p className="text-xs text-gray-500">
                        Orders where the customer opted for a GST Tax Invoice and supplied a valid 15-digit GSTIN.
                      </p>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Buyer GSTIN</th>
                          <th className="p-4">Receiver Name</th>
                          <th className="p-4">Invoice No</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">POS</th>
                          <th className="p-4 text-right">Rate</th>
                          <th className="p-4 text-right">Taxable Value</th>
                          <th className="p-4 text-right">CGST</th>
                          <th className="p-4 text-right">SGST</th>
                          <th className="p-4 text-right">IGST</th>
                          <th className="p-4 text-right">Invoice Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.b2b.length === 0 ? (
                          <tr>
                            <td colSpan={11} className="p-10 text-center text-gray-400">
                              No B2B GSTIN invoices recorded in this period. All retail orders without a buyer GSTIN appear under Table 7 (B2CS).
                            </td>
                          </tr>
                        ) : (
                          report.gstr1.b2b.map((r, i) => (
                            <tr key={i} className="hover:bg-purple-50/20">
                              <td className="p-4 font-mono font-bold text-purple-800">{r.buyerGstin}</td>
                              <td className="p-4 font-medium text-gray-900">{r.buyerName}</td>
                              <td className="p-4 font-mono">
                                <Link href={`/admin/orders/${r.orderId}`} className="text-purple-700 hover:underline font-bold">
                                  {r.invoiceNo}
                                </Link>
                              </td>
                              <td className="p-4 text-gray-600">{r.invoiceDate}</td>
                              <td className="p-4 text-gray-700">{r.pos}</td>
                              <td className="p-4 text-right font-bold">{r.rate}%</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.taxableValue)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.cgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.sgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.igst)}</td>
                              <td className="p-4 text-right font-mono font-bold text-gray-900">{formatInr(r.invoiceValue)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {gstr1SubTab === 'b2cl' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50/40">
                      <h3 className="font-display font-bold text-base text-gray-900">
                        Table 5 — B2C Large Invoices (Inter-State &gt; ₹2,50,000)
                      </h3>
                      <p className="text-xs text-gray-500">
                        Inter-state sales to unregistered buyers where total invoice value exceeds ₹2.5 Lakhs.
                      </p>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Invoice No</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Place of Supply</th>
                          <th className="p-4 text-right">Rate</th>
                          <th className="p-4 text-right">Taxable Value</th>
                          <th className="p-4 text-right">IGST</th>
                          <th className="p-4 text-right">Invoice Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.b2cl.length === 0 ? (
                          <tr>
                            <td colSpan={7} className="p-10 text-center text-gray-400">
                              No Inter-State B2C invoices exceeding ₹2,50,000 in this period.
                            </td>
                          </tr>
                        ) : (
                          report.gstr1.b2cl.map((r, i) => (
                            <tr key={i} className="hover:bg-purple-50/20">
                              <td className="p-4 font-mono font-bold text-purple-700">{r.invoiceNo}</td>
                              <td className="p-4">{r.invoiceDate}</td>
                              <td className="p-4">{r.pos}</td>
                              <td className="p-4 text-right font-bold">{r.rate}%</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.taxableValue)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(r.igst)}</td>
                              <td className="p-4 text-right font-mono font-bold">{formatInr(r.invoiceValue)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {gstr1SubTab === 'hsn' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50/40">
                      <h3 className="font-display font-bold text-base text-gray-900">
                        Table 12 — HSN-Wise Summary of Outward Supplies
                      </h3>
                      <p className="text-xs text-gray-500">
                        Aggregated by HSN Code, UQC (Unit Quantity Code), and GST Rate for GSTR-1 Table 12 submission.
                      </p>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">HSN Code</th>
                          <th className="p-4">Description</th>
                          <th className="p-4">UQC</th>
                          <th className="p-4 text-right">Qty</th>
                          <th className="p-4 text-right">Rate</th>
                          <th className="p-4 text-right">Taxable Value</th>
                          <th className="p-4 text-right">CGST</th>
                          <th className="p-4 text-right">SGST</th>
                          <th className="p-4 text-right">IGST</th>
                          <th className="p-4 text-right">Total Value</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.hsn.length === 0 ? (
                          <tr>
                            <td colSpan={10} className="p-10 text-center text-gray-400">
                              No HSN records found for this period.
                            </td>
                          </tr>
                        ) : (
                          report.gstr1.hsn.map((h, i) => (
                            <tr key={i} className="hover:bg-purple-50/20">
                              <td className="p-4 font-mono font-bold text-purple-800">{h.hsn}</td>
                              <td className="p-4 font-medium text-gray-800">{h.description}</td>
                              <td className="p-4 text-xs text-gray-500">{h.uqc}</td>
                              <td className="p-4 text-right font-bold">{h.totalQty}</td>
                              <td className="p-4 text-right font-bold">{h.rate}%</td>
                              <td className="p-4 text-right font-mono font-semibold">{formatInr(h.taxableValue)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(h.cgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(h.sgst)}</td>
                              <td className="p-4 text-right font-mono">{formatInr(h.igst)}</td>
                              <td className="p-4 text-right font-mono font-bold text-gray-900">{formatInr(h.totalValue)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}

                {gstr1SubTab === 'docs' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-purple-50/40">
                      <h3 className="font-display font-bold text-base text-gray-900">
                        Table 13 — Documents Issued During the Tax Period
                      </h3>
                      <p className="text-xs text-gray-500">
                        Serial number summary of tax invoices issued and cancelled for GSTR-1 Table 13.
                      </p>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Nature of Document</th>
                          <th className="p-4">Sr. No. From</th>
                          <th className="p-4">Sr. No. To</th>
                          <th className="p-4 text-right">Total Number</th>
                          <th className="p-4 text-right">Cancelled</th>
                          <th className="p-4 text-right">Net Issued</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.docs.map((d, i) => (
                          <tr key={i}>
                            <td className="p-4 font-semibold text-gray-900">{d.docType}</td>
                            <td className="p-4 font-mono text-purple-800 font-bold">{d.srNoFrom}</td>
                            <td className="p-4 font-mono text-purple-800 font-bold">{d.srNoTo}</td>
                            <td className="p-4 text-right font-bold">{d.totalNumber}</td>
                            <td className="p-4 text-right font-bold text-rose-600">{d.cancelled}</td>
                            <td className="p-4 text-right font-bold text-emerald-700">{d.netIssued}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {gstr1SubTab === 'cancelled' && (
                  <div className="overflow-x-auto">
                    <div className="px-6 py-4 border-b border-gray-100 bg-rose-50/50">
                      <h3 className="font-display font-bold text-base text-gray-900">
                        Cancelled Orders / Credit Note Log
                      </h3>
                      <p className="text-xs text-gray-500">
                        Cancelled orders are automatically excluded from taxable turnover in GSTR-1 and GSTR-3B.
                      </p>
                    </div>
                    <table className="w-full text-xs sm:text-sm text-left">
                      <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                        <tr>
                          <th className="p-4">Order ID</th>
                          <th className="p-4">Invoice No</th>
                          <th className="p-4">Date</th>
                          <th className="p-4">Customer</th>
                          <th className="p-4">Item</th>
                          <th className="p-4 text-right">Value Excluded</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {report.gstr1.cancelled.length === 0 ? (
                          <tr>
                            <td colSpan={6} className="p-10 text-center text-gray-400">
                              No cancelled orders in this period.
                            </td>
                          </tr>
                        ) : (
                          report.gstr1.cancelled.map((r, i) => (
                            <tr key={i} className="hover:bg-rose-50/20">
                              <td className="p-4 font-mono font-bold text-rose-700">
                                <Link href={`/admin/orders/${r.orderId}`} className="hover:underline">
                                  {r.orderNumber}
                                </Link>
                              </td>
                              <td className="p-4 font-mono">{r.invoiceNo}</td>
                              <td className="p-4">{r.invoiceDate}</td>
                              <td className="p-4 font-medium">{r.customerName}</td>
                              <td className="p-4">{r.itemTitle}</td>
                              <td className="p-4 text-right font-mono font-bold text-rose-600">{formatInr(r.grossTotal)}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 2: GSTR-3B (GSTR-3) SUMMARY                                           */}
          {/* ========================================================================= */}
          {mainTab === 'gstr3b' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-white/85 rounded-3xl p-4 border border-white shadow-sm">
                <div>
                  <h3 className="font-display font-bold text-lg text-gray-900">
                    Form GSTR-3B (Monthly Summary Return / GSTR-3)
                  </h3>
                  <p className="text-xs text-gray-500">
                    Reconciled directly with GSTR-1 outward supplies for period: <strong>{report.meta.periodLabel}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadGstr3bCsv}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download GSTR-3B CSV</span>
                </button>
              </div>

              {/* Section 3.1 */}
              <div className="rounded-3xl bg-white/90 border border-white shadow-xl shadow-purple-950/5 overflow-hidden">
                <div className="px-6 py-4 bg-emerald-50/60 border-b border-emerald-100">
                  <h4 className="font-display font-bold text-base text-gray-900">
                    Table 3.1 — Details of Outward Supplies & Inward Supplies Liable to Reverse Charge
                  </h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                      <tr>
                        <th className="p-4">Section</th>
                        <th className="p-4">Nature of Supplies</th>
                        <th className="p-4 text-right">Total Taxable Value</th>
                        <th className="p-4 text-right">Integrated Tax (IGST)</th>
                        <th className="p-4 text-right">Central Tax (CGST)</th>
                        <th className="p-4 text-right">State/UT Tax (SGST)</th>
                        <th className="p-4 text-right">Cess</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {report.gstr3b.table31.map((row) => (
                        <tr key={row.section} className="hover:bg-emerald-50/20">
                          <td className="p-4 font-mono font-bold text-emerald-800">{row.section}</td>
                          <td className="p-4 font-medium text-gray-800">{row.natureOfSupplies}</td>
                          <td className="p-4 text-right font-mono font-bold">{formatInr(row.taxableValue)}</td>
                          <td className="p-4 text-right font-mono">{formatInr(row.igst)}</td>
                          <td className="p-4 text-right font-mono">{formatInr(row.cgst)}</td>
                          <td className="p-4 text-right font-mono">{formatInr(row.sgst)}</td>
                          <td className="p-4 text-right font-mono">{formatInr(row.cess)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 3.2 */}
              <div className="rounded-3xl bg-white/90 border border-white shadow-xl shadow-purple-950/5 overflow-hidden">
                <div className="px-6 py-4 bg-blue-50/60 border-b border-blue-100">
                  <h4 className="font-display font-bold text-base text-gray-900">
                    Table 3.2 — Inter-State Supplies Made to Unregistered Persons (By Place of Supply)
                  </h4>
                  <p className="text-xs text-gray-500">
                    Mandatory GSTR-3B table for B2C orders shipped outside Tamil Nadu ({report.meta.sellerStateCode})
                  </p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs sm:text-sm text-left">
                    <thead className="bg-gray-50 text-xs font-bold uppercase text-gray-500 border-b">
                      <tr>
                        <th className="p-4">Place of Supply (State/UT)</th>
                        <th className="p-4 text-right">Total Taxable Value</th>
                        <th className="p-4 text-right">Amount of Integrated Tax (IGST)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {report.gstr3b.table32.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="p-8 text-center text-gray-400">
                            No Inter-State taxable B2C supplies in this period.
                          </td>
                        </tr>
                      ) : (
                        report.gstr3b.table32.map((r) => (
                          <tr key={r.posCode} className="hover:bg-blue-50/20">
                            <td className="p-4 font-semibold text-gray-900">{r.pos}</td>
                            <td className="p-4 text-right font-mono font-bold">{formatInr(r.taxableValue)}</td>
                            <td className="p-4 text-right font-mono font-bold text-blue-700">{formatInr(r.igst)}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Section 4 & 6.1: Interactive ITC Offset & Net Tax Payable */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-3xl bg-white/90 border border-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <div className="w-9 h-9 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center">
                      <Calculator className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-base text-gray-900">
                        Table 4 — Eligible ITC Simulator (Purchase Credits)
                      </h4>
                      <p className="text-xs text-gray-500">
                        Enter ITC from supplier / courier GST bills (GSTR-2B) to estimate net cash payable
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-gray-600 block mb-1">IGST Credit (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={itcIgst}
                        onChange={(e) => setItcIgst(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-600 block mb-1">CGST Credit (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={itcCgst}
                        onChange={(e) => setItcCgst(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-mono text-sm font-bold"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-gray-600 block mb-1">SGST Credit (₹)</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={itcSgst}
                        onChange={(e) => setItcSgst(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-gray-200 font-mono text-sm font-bold"
                      />
                    </div>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-purple-50/70 border border-purple-100 flex items-center justify-between text-xs">
                    <span className="font-semibold text-purple-900">Total Input Tax Credit (ITC) Claimed</span>
                    <span className="font-mono font-bold text-purple-900 text-sm">{formatInr(itcCalc.totalItc)}</span>
                  </div>
                </div>

                <div className="rounded-3xl bg-white/90 border border-white p-6 shadow-sm space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-gray-100">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-display font-bold text-base text-gray-900">
                        Table 6.1 — Payment of Tax Summary
                      </h4>
                      <p className="text-xs text-gray-500">Output Tax Payable minus Entered ITC</p>
                    </div>
                  </div>
                  <table className="w-full text-xs">
                    <thead className="text-gray-400 uppercase border-b">
                      <tr>
                        <th className="py-2 text-left">Tax Head</th>
                        <th className="py-2 text-right">Output Tax</th>
                        <th className="py-2 text-right">Paid via ITC</th>
                        <th className="py-2 text-right">Net Cash Payable</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-mono">
                      <tr>
                        <td className="py-2.5 font-sans font-bold text-gray-800">IGST</td>
                        <td className="py-2.5 text-right">{formatInr(report.summary.totalIgst)}</td>
                        <td className="py-2.5 text-right text-emerald-700">{formatInr(Math.min(report.summary.totalIgst, itcCalc.igstIn))}</td>
                        <td className="py-2.5 text-right font-bold text-gray-900">{formatInr(itcCalc.netIgst)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-sans font-bold text-gray-800">CGST</td>
                        <td className="py-2.5 text-right">{formatInr(report.summary.totalCgst)}</td>
                        <td className="py-2.5 text-right text-emerald-700">{formatInr(Math.min(report.summary.totalCgst, itcCalc.cgstIn))}</td>
                        <td className="py-2.5 text-right font-bold text-gray-900">{formatInr(itcCalc.netCgst)}</td>
                      </tr>
                      <tr>
                        <td className="py-2.5 font-sans font-bold text-gray-800">SGST</td>
                        <td className="py-2.5 text-right">{formatInr(report.summary.totalSgst)}</td>
                        <td className="py-2.5 text-right text-emerald-700">{formatInr(Math.min(report.summary.totalSgst, itcCalc.sgstIn))}</td>
                        <td className="py-2.5 text-right font-bold text-gray-900">{formatInr(itcCalc.netSgst)}</td>
                      </tr>
                    </tbody>
                    <tfoot className="border-t-2 border-gray-200 font-bold">
                      <tr>
                        <td className="pt-3 text-gray-900">Total Liability</td>
                        <td className="pt-3 text-right font-mono">{formatInr(report.summary.totalOutputTax)}</td>
                        <td className="pt-3 text-right font-mono text-emerald-700">
                          {formatInr(report.summary.totalOutputTax - itcCalc.netTotalCashPayable)}
                        </td>
                        <td className="pt-3 text-right font-mono text-purple-800 text-sm">
                          {formatInr(itcCalc.netTotalCashPayable)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 3: ITEMIZED ORDER TAX LEDGER (AMAZON MTR STYLE)                       */}
          {/* ========================================================================= */}
          {mainTab === 'mtr' && (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white/90 border border-white p-4 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={mtrSearch}
                    onChange={(e) => setMtrSearch(e.target.value)}
                    placeholder="Search Order ID, Invoice, Customer, State, HSN, Product..."
                    className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-purple-500/20"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Filter className="w-3.5 h-3.5 text-gray-400" />
                  <select
                    value={mtrTypeFilter}
                    onChange={(e) => setMtrTypeFilter(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white"
                  >
                    <option value="ALL">All Types</option>
                    <option value="B2B">B2B Only</option>
                    <option value="B2CS">B2CS Only</option>
                    <option value="B2CL">B2CL Only</option>
                    <option value="Cancel">Cancelled</option>
                  </select>
                  <select
                    value={mtrSupplyFilter}
                    onChange={(e) => setMtrSupplyFilter(e.target.value as any)}
                    className="px-3 py-2 rounded-xl border border-gray-200 text-xs font-bold bg-white"
                  >
                    <option value="ALL">Intra & Inter-State</option>
                    <option value="Intra-State">Intra-State (CGST+SGST)</option>
                    <option value="Inter-State">Inter-State (IGST)</option>
                  </select>
                  <button
                    type="button"
                    onClick={handleDownloadMtrCsv}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-900 hover:bg-purple-950 text-white text-xs font-bold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export MTR CSV</span>
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 border border-white shadow-xl shadow-purple-950/5 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 font-bold uppercase text-gray-500 border-b">
                      <tr>
                        <th className="p-3.5">Invoice / Order</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5">Buyer & POS</th>
                        <th className="p-3.5">Item & HSN</th>
                        <th className="p-3.5 text-right">Qty</th>
                        <th className="p-3.5 text-right">Rate</th>
                        <th className="p-3.5 text-right">Taxable</th>
                        <th className="p-3.5 text-right">CGST</th>
                        <th className="p-3.5 text-right">SGST</th>
                        <th className="p-3.5 text-right">IGST</th>
                        <th className="p-3.5 text-right">Total</th>
                        <th className="p-3.5 text-right">Tax Invoice</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredMtr.length === 0 ? (
                        <tr>
                          <td colSpan={12} className="p-10 text-center text-gray-400">
                            No matching tax ledger transactions found.
                          </td>
                        </tr>
                      ) : (
                        filteredMtr.map((r, i) => (
                          <tr key={`${r.orderId}-${i}`} className="hover:bg-purple-50/20">
                            <td className="p-3.5">
                              <div className="font-mono font-bold text-purple-800">{r.invoiceNo}</div>
                              <Link href={`/admin/orders/${r.orderId}`} className="text-[10px] font-mono text-gray-500 hover:underline">
                                {r.orderNumber}
                              </Link>
                              <div className="mt-0.5">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                    r.transactionType === 'B2B'
                                      ? 'bg-amber-100 text-amber-800'
                                      : r.transactionType === 'Cancel'
                                      ? 'bg-rose-100 text-rose-700'
                                      : 'bg-gray-100 text-gray-700'
                                  }`}
                                >
                                  {r.transactionType}
                                </span>
                              </div>
                            </td>
                            <td className="p-3.5 whitespace-nowrap text-gray-600">{r.invoiceDate}</td>
                            <td className="p-3.5">
                              <div className="font-semibold text-gray-900">{r.customerName}</div>
                              <div className="text-[11px] text-gray-500">{r.pos}</div>
                              {r.buyerGstin && (
                                <div className="text-[10px] font-mono text-purple-700 font-bold">{r.buyerGstin}</div>
                              )}
                            </td>
                            <td className="p-3.5 max-w-[220px]">
                              <div className="font-medium text-gray-900 line-clamp-2">{r.itemTitle}</div>
                              <div className="text-[10px] font-mono text-gray-500 mt-0.5">
                                HSN: <strong className="text-gray-700">{r.hsn}</strong> · {r.supplyType}
                              </div>
                            </td>
                            <td className="p-3.5 text-right font-bold">{r.qty}</td>
                            <td className="p-3.5 text-right font-bold">{r.rate}%</td>
                            <td className="p-3.5 text-right font-mono">{formatInr(r.taxableValue)}</td>
                            <td className="p-3.5 text-right font-mono">{formatInr(r.cgstAmount)}</td>
                            <td className="p-3.5 text-right font-mono">{formatInr(r.sgstAmount)}</td>
                            <td className="p-3.5 text-right font-mono">{formatInr(r.igstAmount)}</td>
                            <td className="p-3.5 text-right font-mono font-bold text-gray-900">{formatInr(r.grossTotal)}</td>
                            <td className="p-3.5 text-right">
                              <Link
                                href={`/admin/orders/${r.orderId}/label`}
                                target="_blank"
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-[11px]"
                              >
                                <span>Invoice</span>
                                <ExternalLink className="w-3 h-3" />
                              </Link>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================================= */}
          {/* TAB 4: HSN RULES & FILING GUIDE                                           */}
          {/* ========================================================================= */}
          {mainTab === 'guide' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-3xl bg-white/90 border border-white p-6 shadow-sm space-y-4">
                <h3 className="font-display font-bold text-lg text-gray-900">
                  Automatic HSN & GST Slab Mapping
                </h3>
                <p className="text-xs text-gray-600 leading-relaxed">
                  Your store automatically classifies products using Indian GST Tariff rules. You can also override HSN or GST rate per product by adding a spec row named <code className="px-1.5 py-0.5 bg-purple-50 rounded font-mono text-purple-800">hsn</code> or <code className="px-1.5 py-0.5 bg-purple-50 rounded font-mono text-purple-800">gst_rate</code> when editing any product.
                </p>
                <div className="overflow-x-auto border border-gray-100 rounded-2xl">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-gray-50 font-bold text-gray-500 border-b">
                      <tr>
                        <th className="p-3">Category / Item</th>
                        <th className="p-3">Default HSN</th>
                        <th className="p-3">GST Slab</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      <tr><td className="p-3 font-semibold">Silk / Pattu Sarees</td><td className="p-3 font-mono">5407</td><td className="p-3 font-bold text-emerald-700">5%</td></tr>
                      <tr><td className="p-3 font-semibold">Cotton Sarees</td><td className="p-3 font-mono">5208</td><td className="p-3 font-bold text-emerald-700">5%</td></tr>
                      <tr><td className="p-3 font-semibold">Shirts (≤ ₹1,000 / &gt; ₹1,000)</td><td className="p-3 font-mono">6205</td><td className="p-3 font-bold text-emerald-700">5% / 12%</td></tr>
                      <tr><td className="p-3 font-semibold">Pants & Trousers (≤ ₹1,000 / &gt; ₹1,000)</td><td className="p-3 font-mono">6203</td><td className="p-3 font-bold text-emerald-700">5% / 12%</td></tr>
                      <tr><td className="p-3 font-semibold">Traditional Vesti / Dhoti</td><td className="p-3 font-mono">6207</td><td className="p-3 font-bold text-emerald-700">5%</td></tr>
                      <tr><td className="p-3 font-semibold">Cocopeat Bricks & Powder</td><td className="p-3 font-mono">5305</td><td className="p-3 font-bold text-emerald-700">5%</td></tr>
                      <tr><td className="p-3 font-semibold">Cold-Pressed Coconut Oil</td><td className="p-3 font-mono">1513</td><td className="p-3 font-bold text-emerald-700">5%</td></tr>
                      <tr><td className="p-3 font-semibold">Natural Coir Scrubbers</td><td className="p-3 font-mono">9603</td><td className="p-3 font-bold text-amber-700">12%</td></tr>
                      <tr><td className="p-3 font-semibold">Fresh Raw Coconuts</td><td className="p-3 font-mono">0801</td><td className="p-3 font-bold text-gray-600">0% (Exempt)</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="rounded-3xl bg-white/90 border border-white p-6 shadow-sm space-y-4">
                <h3 className="font-display font-bold text-lg text-gray-900">
                  How to File on GST Portal (gst.gov.in)
                </h3>
                <ol className="space-y-3 text-xs text-gray-600 list-decimal list-inside leading-relaxed">
                  <li>
                    <strong>Select your Filing Month or Quarter:</strong> Use the Monthly / Quarterly (QRMP) filter above to match your GST return period.
                  </li>
                  <li>
                    <strong>Download GSTR-1 JSON or CSVs:</strong> Click <strong>GSTR-1 JSON</strong> to download the official GSTN offline utility JSON file, or export individual Table 4 (B2B), Table 7 (B2CS), and Table 12 (HSN) CSVs to share with your Chartered Accountant.
                  </li>
                  <li>
                    <strong>Reconcile GSTR-3B (GSTR-3):</strong> Switch to the <strong>GSTR-3B / GSTR-3 Summary</strong> tab to verify Table 3.1(a) Taxable Outward Supplies, Table 3.2 Inter-State Unregistered POS totals, and enter your GSTR-2B Input Tax Credit (ITC) to preview net cash tax payable.
                  </li>
                  <li>
                    <strong>Verify Place of Supply Split:</strong> Shipments inside <strong>Tamil Nadu (33)</strong> split GST into equal <strong>CGST + SGST</strong>. Shipments to all other states automatically compute <strong>IGST</strong>.
                  </li>
                </ol>
                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-100 text-xs text-purple-900">
                  <strong>Pro Tip:</strong> Click <strong>CA PDF Statement</strong> anytime to generate a clean, audit-ready PDF summarizing both GSTR-1 and GSTR-3B totals for your records.
                </div>
              </div>
            </div>
          )}
        </>
      ) : null}
    </div>
  )
}
