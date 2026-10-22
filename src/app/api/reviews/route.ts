import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { sanitizePlainText } from '@/lib/sanitize'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user) {
      return NextResponse.json(
        { error: 'You must be signed in to submit a product review.' },
        { status: 401 }
      )
    }

    const body = await req.json()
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

    const reviewerName = session.user.name || session.user.email?.split('@')[0] || 'Verified Customer'

    // Create review
    const review = await prisma.review.create({
      data: {
        productId,
        name: reviewerName,
        rating: numRating,
        comment: cleanComment,
        verified: true,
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
      revalidatePath('/clothes')
      revalidatePath('/coconut-products')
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
    return NextResponse.json({ error: error.message || 'Failed to submit review' }, { status: 500 })
  }
}
