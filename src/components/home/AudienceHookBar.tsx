'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Check, Copy, Sparkles, Tag, Truck, ShieldCheck, RotateCcw } from 'lucide-react'
import { getImageUrl, formatPrice } from '@/lib/utils'

export interface StoryItem {
  label: string
  sublabel: string
  href: string
  image: string
  badge?: string
  accent?: string
}

export interface PublicOffer {
  code: string
  type: string
  value: number
  minOrder: number
}

interface Props {
  stories: StoryItem[]
  featuredOffer?: PublicOffer | null
}

export default function AudienceHookBar({ stories, featuredOffer }: Props) {
  const [copied, setCopied] = useState(false)

  const handleCopyCoupon = async () => {
    if (!featuredOffer?.code) return
    try {
      await navigator.clipboard?.writeText(featuredOffer.code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    }
  }

  return (
    <section
      aria-label="Trending collections and offers"
      className="bg-white border-b border-stone-200/80 shadow-[0_8px_30px_-20px_rgba(24,8,34,0.12)]"
    >
      {/* 1. Interactive Festive Offer / Trust Conversion Ribbon */}
      <div className="bg-gradient-to-r from-[#240636] via-[#4a0b52] to-[#240636] text-white border-b border-amber-400/20">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
          {featuredOffer ? (
            <div className="flex flex-wrap items-center gap-2 mx-auto sm:mx-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-300 text-stone-950 text-[10px] font-extrabold uppercase tracking-wider">
                <Tag className="w-3 h-3" />
                Live Offer
              </span>
              <span className="font-medium text-amber-100">
                Get{' '}
                <strong className="text-amber-300">
                  {featuredOffer.type === 'percent'
                    ? `${featuredOffer.value}% OFF`
                    : `${formatPrice(featuredOffer.value)} OFF`}
                </strong>
                {featuredOffer.minOrder > 0
                  ? ` on orders ${formatPrice(featuredOffer.minOrder)}+`
                  : ' sitewide'}
              </span>
              <button
                type="button"
                onClick={handleCopyCoupon}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-amber-300 hover:text-stone-950 border border-amber-300/40 text-amber-200 font-bold text-[11px] tracking-wider transition-all active:scale-95"
              >
                <span>{featuredOffer.code}</span>
                {copied ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-300" />
                    <span className="text-[10px]">Copied!</span>
                  </>
                ) : (
                  <Copy className="w-3 h-3" />
                )}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 mx-auto sm:mx-0 text-amber-100 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 flex-shrink-0" />
              <span>Direct from Salem &amp; Elampillai Master Looms · Insured Pan-India Dispatch</span>
            </div>
          )}

          <div className="hidden md:flex items-center gap-5 text-[11px] text-stone-200 font-medium">
            <span className="inline-flex items-center gap-1.5">
              <Truck className="w-3.5 h-3.5 text-amber-300" />
              Cash on Delivery Available
            </span>
            <span className="inline-flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-amber-300" />
              7-Day Easy Exchange
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              Official GST Invoice
            </span>
          </div>
        </div>
      </div>

      {/* 2. Quick-Grab Visual Saree Story Circles */}
      {stories.length > 0 && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-5">
          <div className="overflow-x-auto no-scrollbar" style={{ scrollbarWidth: 'none' }}>
            <div className="flex items-start gap-3.5 sm:gap-5 w-max mx-auto px-1">
              {stories.map((story) => (
                <Link
                  key={story.label}
                  href={story.href}
                  className="group flex flex-col items-center w-[76px] sm:w-[92px] flex-shrink-0 text-center"
                >
                  <div className="relative p-[2.5px] rounded-full bg-gradient-to-tr from-[#701a75] via-[#db2777] to-[#f59e0b] shadow-sm group-hover:scale-105 group-hover:shadow-md transition-all duration-300">
                    <div className="w-[62px] h-[62px] sm:w-[74px] sm:h-[74px] rounded-full overflow-hidden bg-[#F6F4F0] ring-2 ring-white">
                      <img
                        src={getImageUrl(story.image)}
                        alt={story.label}
                        className="w-full h-full object-cover object-top group-hover:scale-110 transition-transform duration-500"
                        loading="eager"
                        onError={(e) => {
                          const img = e.currentTarget as HTMLImageElement
                          img.onerror = null
                          img.src = 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&q=80'
                        }}
                      />
                    </div>
                    {story.badge && (
                      <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 px-1.5 py-0.5 rounded-full bg-stone-950 text-amber-200 text-[8.5px] font-bold uppercase tracking-wider whitespace-nowrap border border-amber-300/40 shadow-xs">
                        {story.badge}
                      </span>
                    )}
                  </div>
                  <span className="mt-2 text-[11px] sm:text-xs font-semibold text-stone-900 group-hover:text-purple-900 leading-tight line-clamp-1">
                    {story.label}
                  </span>
                  <span className="text-[9.5px] sm:text-[10px] text-stone-500 leading-tight line-clamp-1 mt-0.5">
                    {story.sublabel}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
