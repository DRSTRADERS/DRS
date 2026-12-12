import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { sanitizePlainText } from '@/lib/sanitize'

const reviewRateLimitMap = new Map<string, { count: number; firstAttempt: number }>()

function checkReviewRateLimit(key: string): boolean {
  const now = Date.now()
  if (reviewRateLimitMap.size > 500) {
    Array.from(reviewRateLimitMap.entries()).forEach(([k, v]) => {
      if (now - v.firstAttempt > 15 * 60 * 1000) reviewRateLimitMap.delete(k)
    })
  }
  const rec = reviewRateLimitMap.get(key)
  if (!rec || now - rec.firstAttempt > 15 * 60 * 1000) {
    reviewRateLimitMap.set(key, { count: 1, firstAttempt: now })
    return true
  }
  if (rec.count >= 5) return false
  rec.count++
  return true
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { error: 'You must be signed in to submit a product review.' },
        { status: 401 }
      )
    }

    const rateKey = (session.user.email || (session.user as any).id || req.headers.get('x-real-ip') || 'user').toLowerCase()
    if (!checkReviewRateLimit(rateKey)) {
      return NextResponse.json(
        { error: 'Too many review submissions. Please wait a few minutes.' },
        { status: 429 }
      )
    }

    const body = await req.json().catch(() => null)
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 })
    }
    const { productId, rating, comment } = body

    if (!productId || typeof productId !== 'string') {
      return NextResponse.json({ error: 'Product ID is required.' }, { status: 400 })
    }

    const numRating = parseInt(rating, 10)
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      return NextResponse.json({ error: 'Rating must be between 1 and 5 stars.' }, { status: 400 })
    }

    const cleanComment = sanitizePlainText((comment || '').toString()).slice(0, 1000).trim()
    if (!cleanComment) {
      return NextResponse.json({ error: 'Please write a brief comment describing your experience.' }, { status: 400 })
    }

    // Verify product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    })

    if (!product) {
      return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
    }

    const rawName = session.user.name || session.user.email?.split('@')[0] || 'Customer'
    const reviewerName = sanitizePlainText(rawName).slice(0, 80).trim() || 'Customer'

    const sessionEmail = (session.user.email || '').trim()
    const sessionPhone = String((session.user as any)?.phone || '').replace(/[^0-9]/g, '').slice(-10)
    const purchaseOr: any[] = []
    if (sessionEmail && !sessionEmail.endsWith('@drstraders.local')) {
      purchaseOr.push({ customerEmail: { equals: sessionEmail, mode: 'insensitive' } })
    }
    if (sessionPhone.length === 10) {
      purchaseOr.push(
        { customerPhone: sessionPhone },
        { customerPhone: `+91${sessionPhone}` }
      )
    }
    const purchasedOrder = purchaseOr.length > 0
      ? await prisma.order.findFirst({
          where: {
            OR: purchaseOr,
            items: { some: { productId } },
          },
          select: { id: true },
        })
      : null

    // Create review
    const review = await prisma.review.create({
      data: {
        productId,
        name: reviewerName,
        rating: numRating,
        comment: cleanComment,
        verified: Boolean(purchasedOrder),
      }
    })

    // Recompute product aggregated rating and count
    const allReviews = await prisma.review.findMany({
      where: { productId }
    })

    const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
    const updatedProduct = await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round(avgRating * 10) / 10,
        reviewCount: allReviews.length,
      }
    })

    try {
      revalidatePath('/', 'layout')
      revalidatePath('/')
      revalidatePath('/sarees')
      revalidatePath(`/products/${product.slug}`)
      revalidatePath(`/products/${product.id}`)
    } catch (e) {
      console.warn('Revalidation warning:', e)
    }

    return NextResponse.json({
      success: true,
      review: {
        id: review.id,
        name: review.name,
        rating: review.rating,
        comment: review.comment,
        verified: review.verified,
        createdAt: review.createdAt.toISOString(),
      },
      newRating: updatedProduct.rating,
      newReviewCount: updatedProduct.reviewCount,
    }, { status: 201 })
  } catch (error: any) {
    console.error('Submit review error:', error)
    return NextResponse.json({ error: 'Failed to submit review' }, { status: 500 })
  }
}
