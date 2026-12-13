import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'
import { formatFinancialPeriod, generateGstReportData } from '@/lib/gst'

export const dynamic = 'force-dynamic'

function parsePeriodRange(searchParams: URLSearchParams): {
  startDate: Date
  endDate: Date
  periodLabel: string
  filingPeriodMMYYYY: string
} {
  const periodType = searchParams.get('periodType') || 'month'
  const now = new Date()

  if (periodType === 'all') {
    const startDate = new Date('2020-01-01T00:00:00+05:30')
    const endDate = new Date(now.getTime() + 24 * 60 * 60 * 1000)
    return {
      startDate,
      endDate,
      periodLabel: 'All Time Records',
      filingPeriodMMYYYY: formatFinancialPeriod(now),
    }
  }

  if (periodType === 'custom') {
    const s = searchParams.get('startDate')
    const e = searchParams.get('endDate')
    const startDate = s ? new Date(`${s}T00:00:00+05:30`) : new Date(now.getFullYear(), now.getMonth(), 1)
    const endDate = e ? new Date(`${e}T23:59:59.999+05:30`) : now
    return {
      startDate,
      endDate,
      periodLabel: `${s || startDate.toISOString().slice(0, 10)} to ${e || endDate.toISOString().slice(0, 10)}`,
      filingPeriodMMYYYY: formatFinancialPeriod(endDate),
    }
  }

  if (periodType === 'quarter') {
    const fyStartYear = parseInt(searchParams.get('fyStartYear') || String(now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear()), 10)
    const q = searchParams.get('quarter') || 'Q1'
    let startMonth = 3 // April (0-indexed)
    let year = fyStartYear
    let qLabel = `Q1 (Apr–Jun ${fyStartYear})`

    if (q === 'Q2') {
      startMonth = 6 // Jul
      qLabel = `Q2 (Jul–Sep ${fyStartYear})`
    } else if (q === 'Q3') {
      startMonth = 9 // Oct
      qLabel = `Q3 (Oct–Dec ${fyStartYear})`
    } else if (q === 'Q4') {
      startMonth = 0 // Jan of next calendar year
      year = fyStartYear + 1
      qLabel = `Q4 (Jan–Mar ${fyStartYear + 1})`
    }

    const mStr = String(startMonth + 1).padStart(2, '0')
    const endMonthDate = new Date(year, startMonth + 3, 0)
    const endMStr = String(endMonthDate.getMonth() + 1).padStart(2, '0')
    const endDStr = String(endMonthDate.getDate()).padStart(2, '0')

    const startDate = new Date(`${year}-${mStr}-01T00:00:00+05:30`)
    const endDate = new Date(`${endMonthDate.getFullYear()}-${endMStr}-${endDStr}T23:59:59.999+05:30`)

    return {
      startDate,
      endDate,
      periodLabel: `FY ${fyStartYear}-${String(fyStartYear + 1).slice(-2)} · ${qLabel}`,
      filingPeriodMMYYYY: `${endMStr}${endMonthDate.getFullYear()}`,
    }
  }

  if (periodType === 'fy') {
    const fyStartYear = parseInt(searchParams.get('fyStartYear') || String(now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear()), 10)
    const startDate = new Date(`${fyStartYear}-04-01T00:00:00+05:30`)
    const endDate = new Date(`${fyStartYear + 1}-03-31T23:59:59.999+05:30`)
    return {
      startDate,
      endDate,
      periodLabel: `FY ${fyStartYear}-${String(fyStartYear + 1).slice(-2)} (Apr ${fyStartYear} – Mar ${fyStartYear + 1})`,
      filingPeriodMMYYYY: `03${fyStartYear + 1}`,
    }
  }

  // Default: monthly (YYYY-MM)
  const monthParam = searchParams.get('month') || `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  const [yStr, mStr] = monthParam.split('-')
  const year = parseInt(yStr, 10) || now.getFullYear()
  const monthIdx = (parseInt(mStr, 10) || now.getMonth() + 1) - 1
  const lastDay = new Date(year, monthIdx + 1, 0).getDate()
  const paddedM = String(monthIdx + 1).padStart(2, '0')

  const startDate = new Date(`${year}-${paddedM}-01T00:00:00+05:30`)
  const endDate = new Date(`${year}-${paddedM}-${String(lastDay).padStart(2, '0')}T23:59:59.999+05:30`)

  const monthName = startDate.toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })
  return {
    startDate,
    endDate,
    periodLabel: monthName,
    filingPeriodMMYYYY: `${paddedM}${year}`,
  }
}

export async function GET(req: NextRequest) {
  if (!(await verifyAdmin(req, 'gst'))) {
    return NextResponse.json({ error: 'Forbidden: Admin access required' }, { status: 403 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const { startDate, endDate, periodLabel, filingPeriodMMYYYY } = parsePeriodRange(searchParams)
    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime()) || startDate > endDate) {
      return NextResponse.json({ error: 'Invalid date range parameters' }, { status: 400 })
    }
    const rawStatusFilter = searchParams.get('statusFilter') || 'valid'
    const statusFilter: 'valid' | 'delivered' | 'all' =
      rawStatusFilter === 'delivered' || rawStatusFilter === 'all' ? rawStatusFilter : 'valid'
    const includeShippingInTax = searchParams.get('includeShippingInTax') !== 'false'

    const [orders, gstSetting] = await Promise.all([
      prisma.order.findMany({
        where: {
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: {
                  sku: true,
                  category: true,
                  subcategory: true,
                  specs: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.siteSettings.findUnique({
        where: { key: 'gst_number' },
      }),
    ])

    const report = generateGstReportData({
      orders,
      sellerGstin: gstSetting?.value || '33HVZPM3036F1Z7',
      periodLabel,
      filingPeriodMMYYYY,
      startDate,
      endDate,
      includeShippingInTax,
      statusFilter,
    })

    return NextResponse.json({ report })
  } catch (error: any) {
    console.error('[GST Reports API Error]:', error)
    return NextResponse.json(
      { error: 'Failed to generate GST reports' },
      { status: 500 }
    )
  }
}
