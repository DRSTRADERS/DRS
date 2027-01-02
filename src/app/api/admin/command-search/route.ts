import { NextRequest, NextResponse } from 'next/server'
import { prisma, releaseIdlePrisma } from '@/lib/prisma'
import { verifyAdmin } from '@/lib/adminAuth'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(req: NextRequest) {
  try {
    const canAny = await verifyAdmin(req)
    if (!canAny) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const q = (req.nextUrl.searchParams.get('q') || '').trim()
    if (!q || q.length < 2) {
      return NextResponse.json({ orders: [], products: [] })
    }

    const [canOrders, canProducts] = await Promise.all([
      verifyAdmin(req, 'orders'),
      verifyAdmin(req, 'products'),
    ])

    const [orders, products] = await Promise.all([
      canOrders
        ? prisma.order.findMany({
            where: {
              OR: [
                { orderNumber: { contains: q, mode: 'insensitive' } },
                { customerName: { contains: q, mode: 'insensitive' } },
                { customerPhone: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { createdAt: 'desc' },
            take: 5,
            select: {
              id: true,
              orderNumber: true,
              customerName: true,
              total: true,
              status: true,
            },
          })
        : Promise.resolve([]),
      canProducts
        ? prisma.product.findMany({
            where: {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { sku: { contains: q, mode: 'insensitive' } },
                { subcategory: { contains: q, mode: 'insensitive' } },
              ],
            },
            orderBy: { updatedAt: 'desc' },
            take: 5,
            select: {
              id: true,
              title: true,
              sku: true,
              price: true,
              stock: true,
              isActive: true,
            },
          })
        : Promise.resolve([]),
    ])

    return NextResponse.json(
      { orders, products },
      { headers: { 'Cache-Control': 'no-store' } }
    )
  } catch (err) {
    console.error('[Command Search Error]:', err)
    return NextResponse.json({ error: 'Search failed' }, { status: 500 })
  } finally {
    await releaseIdlePrisma()
  }
}
