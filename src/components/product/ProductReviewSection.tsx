'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Star, MessageSquare, CheckCircle2, Lock, Loader2, Sparkles, Send } from 'lucide-react'

interface ReviewItem {
  id: string
  name: string
  rating: number
  comment?: string | null
  verified?: boolean
  createdAt: string
}

interface Props {
  productId: string
  productSlug: string
  initialReviews: ReviewItem[]
  currentRating: number
  totalReviewCount: number
}

export default function ProductReviewSection({
  productId,
  productSlug,
  initialReviews = [],
  currentRating = 0,
  totalReviewCount = 0,
}: Props) {
  const { data: session, status } = useSession()
  const [reviews, setReviews] = useState<ReviewItem[]>(initialReviews)
  const [rating, setRating] = useState<number>(5)
  const [hoverRating, setHoverRating] = useState<number>(0)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const isLoggedIn = status === 'authenticated' && Boolean(session?.user)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isLoggedIn) return

    if (!comment.trim()) {
      setError('Please provide feedback about your experience with this product.')
      return
    }

    setSubmitting(true)
    setError(null)

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId,
          rating,
          comment: comment.trim(),
        }),
      })

      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Failed to submit review')
      }

      setReviews([data.review, ...reviews])
      setComment('')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 5000)
    } catch (err: any) {
      console.error('Review submission error:', err)
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const averageRating = reviews.length > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : (currentRating > 0 ? currentRating.toFixed(1) : '0')

  const callbackUrl = `/products/${productSlug}`

  return (
    <div className="space-y-8">
      {/* 1. Rating Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 rounded-3xl bg-stone-50 border border-stone-100">
        <div className="flex items-center gap-4">
          <div className="text-4xl sm:text-5xl font-extrabold text-stone-900 font-serif">
            {averageRating}
          </div>
          <div>
            <div className="flex items-center gap-1 mb-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`w-5 h-5 ${
                    star <= Math.round(Number(averageRating))
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-stone-300'
                  }`}
                />
              ))}
            </div>
            <p className="text-xs font-medium text-stone-600">
              Based on {reviews.length} authentic customer {reviews.length === 1 ? 'review' : 'reviews'}
            </p>
          </div>
        </div>

        <div className="text-xs text-stone-500 font-medium flex items-center gap-1.5">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Only verified, logged-in customer reviews accepted</span>
        </div>
      </div>

      {/* 2. Write a Review Form or Login Gate */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-stone-200/80 shadow-sm">
        {isLoggedIn ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div>
                <h3 className="font-serif font-bold text-lg text-stone-900 flex items-center gap-2">
                  <span>Write a Customer Review</span>
                  <Sparkles className="w-4 h-4 text-amber-500" />
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Signed in as <span className="font-semibold text-stone-800">{session.user?.name || session.user?.email}</span>
                </p>
              </div>
            </div>

            {/* Interactive Star Picker */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                Your Rating *
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 -m-1 focus:outline-none transition-transform hover:scale-110"
                    aria-label={`Rate ${star} star`}
                  >
                    <Star
                      className={`w-7 h-7 cursor-pointer transition-colors ${
                        star <= (hoverRating || rating)
                          ? 'fill-amber-400 text-amber-400 drop-shadow'
                          : 'text-stone-300 hover:text-amber-200'
                      }`}
                    />
                  </button>
                ))}
                <span className="text-xs font-bold text-stone-700 ml-2">
                  {rating === 5 && 'Outstanding (5/5)'}
                  {rating === 4 && 'Very Good (4/5)'}
                  {rating === 3 && 'Average (3/5)'}
                  {rating === 2 && 'Fair (2/5)'}
                  {rating === 1 && 'Poor (1/5)'}
                </span>
              </div>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-600 mb-2">
                Your Review Feedback *
              </label>
              <textarea
                required
                rows={4}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience regarding the fabric, packaging, finish, or soil enhancement..."
                className="w-full px-4 py-3 rounded-2xl border border-stone-200 text-stone-900 placeholder-stone-400 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-600 transition-all resize-none"
              />
            </div>

            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                {error}
              </div>
            )}

            {success && (
              <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                <span>Thank you! Your verified review has been published.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl saree-gradient text-white text-xs font-bold shadow-md hover:shadow-lg hover:shadow-fuchsia-600/20 hover:-translate-y-0.5 active:translate-y-0 transition-all disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Submit Verified Review</span>
                </>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-amber-50 border border-amber-200/70 text-amber-600 flex items-center justify-center flex-shrink-0">
                <Lock className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-serif font-bold text-base text-stone-900">
                  Only Logged-in Customers Can Review
                </h4>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sign in to your DRS TRADERS customer account to submit an authentic rating and feedback.
                </p>
              </div>
            </div>

            <Link
              href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl saree-gradient text-white text-xs font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all whitespace-nowrap"
            >
              <span>Sign In to Leave a Review</span>
            </Link>
          </div>
        )}
      </div>

      {/* 3. Customer Reviews List */}
      <div className="space-y-4">
        <h3 className="font-serif font-bold text-lg text-stone-900 flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-purple-600" />
          <span>Customer Feedback ({reviews.length})</span>
        </h3>

        {reviews.length === 0 ? (
          <div className="p-8 rounded-3xl bg-stone-50 border border-dashed border-stone-200 text-center">
            <MessageSquare className="w-10 h-10 text-stone-300 mx-auto mb-2" />
            <p className="text-sm font-semibold text-stone-700">No customer reviews yet</p>
            <p className="text-xs text-stone-500 mt-1">
              Be the first customer to purchase and share your experience!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((r) => (
              <div
                key={r.id}
                className="p-5 rounded-3xl bg-white border border-stone-200/70 shadow-sm space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`w-3.5 h-3.5 ${
                          star <= r.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-stone-200'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] text-stone-400">
                    {r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    }) : ''}
                  </span>
                </div>

                {r.comment && (
                  <p className="text-xs sm:text-sm text-stone-700 leading-relaxed">
                    &ldquo;{r.comment}&rdquo;
                  </p>
                )}

                <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                  <span className="w-6 h-6 rounded-full saree-gradient text-white text-[10px] font-bold flex items-center justify-center">
                    {r.name?.charAt(0)?.toUpperCase() || 'C'}
                  </span>
                  <span className="text-xs font-semibold text-stone-800">{r.name}</span>
                  {r.verified && (
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <CheckCircle2 className="w-2.5 h-2.5" />
                      Verified
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
