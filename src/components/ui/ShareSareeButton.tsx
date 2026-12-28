'use client'

import { useState, useRef, useEffect } from 'react'
import { Share2, Check } from 'lucide-react'

interface ShareSareeButtonProps {
  title: string
  slug: string
  price?: number
  variant?: 'icon' | 'pill'
  className?: string
}

function legacyCopyText(text: string): boolean {
  const previousFocus = document.activeElement as HTMLElement | null
  const field = document.createElement('textarea')
  field.value = text
  field.setAttribute('readonly', '')
  field.style.cssText = 'position:fixed;inset-block-start:0;opacity:0;pointer-events:none'
  document.body.append(field)
  field.select()
  try {
    return document.execCommand('copy')
  } catch {
    return false
  } finally {
    field.remove()
    previousFocus?.focus({ preventScroll: true })
  }
}

export default function ShareSareeButton({
  title,
  slug,
  price,
  variant = 'icon',
  className = '',
}: ShareSareeButtonProps) {
  const [feedback, setFeedback] = useState<'copied' | 'shared' | 'failed' | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastAnnouncementRef = useRef('')

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const showStatus = (state: 'copied' | 'shared' | 'failed', text: string) => {
    if (timerRef.current) clearTimeout(timerRef.current)
    setFeedback(state)
    let nextText = text
    if (nextText === lastAnnouncementRef.current) {
      nextText += '\u00A0'
    }
    lastAnnouncementRef.current = nextText
    setAnnouncement('')
    requestAnimationFrame(() => setAnnouncement(nextText))

    timerRef.current = setTimeout(() => {
      setFeedback(null)
      setAnnouncement('')
    }, 2200)
  }

  const handleShare = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    e.stopPropagation()

    const origin = typeof window !== 'undefined' ? window.location.origin : 'https://www.drstraders.in'
    const cleanSlug = slug.startsWith('/') ? slug.slice(1) : slug
    const shareUrl = `${origin}/products/${cleanSlug}`
    const priceLabel = typeof price === 'number' ? ` (₹${price.toLocaleString('en-IN')})` : ''
    const shareText = `Check out ${title}${priceLabel} from DRS TRADERS, Salem`

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `${title} | DRS TRADERS`,
          text: shareText,
          url: shareUrl,
        })
        showStatus('shared', 'Shared')
        return
      } catch (err: any) {
        if (err?.name === 'AbortError') return
      }
    }

    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareUrl)
        showStatus('copied', 'Copied')
        return
      }
    } catch {
      // Fallback below
    }

    if (legacyCopyText(shareUrl)) {
      showStatus('copied', 'Copied')
    } else {
      showStatus('failed', 'Copy failed')
    }
  }

  const isSuccess = feedback === 'copied' || feedback === 'shared'
  const isError = feedback === 'failed'

  return (
    <span className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleShare}
        data-copied={isSuccess ? '' : undefined}
        data-failed={isError ? '' : undefined}
        aria-label={variant === 'icon' ? `Share ${title}` : undefined}
        className={
          variant === 'icon'
            ? `icon-hit-target min-w-[40px] min-h-[40px] p-2 rounded-full backdrop-blur-md shadow-xs transition-all duration-200 hover:scale-105 active:scale-95 flex items-center justify-center ${
                isSuccess
                  ? 'bg-emerald-600 text-white border border-emerald-600'
                  : isError
                  ? 'bg-rose-600 text-white border border-rose-600'
                  : 'bg-white/90 hover:bg-white text-stone-700 hover:text-purple-800 border border-stone-200/60'
              }`
            : `inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold border transition-all duration-200 active:scale-95 ${
                isSuccess
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                  : isError
                  ? 'bg-rose-50 border-rose-300 text-rose-800'
                  : 'bg-white hover:bg-purple-50 border-stone-200 hover:border-purple-300 text-stone-800 hover:text-purple-900 shadow-xs'
              }`
        }
      >
        {isSuccess ? (
          <Check className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        ) : (
          <Share2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
        )}
        {variant === 'pill' && (
          <span>
            {feedback === 'copied'
              ? 'Link Copied'
              : feedback === 'shared'
              ? 'Shared'
              : feedback === 'failed'
              ? 'Copy Failed'
              : 'Share Saree'}
          </span>
        )}
      </button>

      {/* Accessible status bubble outside <button> using opacity so AT announces reliably */}
      <span
        role="status"
        className={`pointer-events-none absolute ${
          variant === 'icon' ? 'right-full mr-2 top-1/2 -translate-y-1/2' : 'left-1/2 -translate-x-1/2 -top-8'
        } px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap shadow-md transition-opacity duration-150 ${
          announcement
            ? isError
              ? 'opacity-100 bg-rose-600 text-white'
              : 'opacity-100 bg-stone-900 text-amber-200'
            : 'opacity-0 bg-stone-900 text-amber-200'
        }`}
      >
        {announcement}
      </span>
    </span>
  )
}
