'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, ShoppingBag, ArrowRight } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function HeroSection({ banners = [] }: { banners?: any[] }) {
  const [current, setCurrent] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  // Touch swipe support for mobile
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)

  const cleanHref = (url?: string) => {
    if (!url) return '/clothes'
    try {
      if (url.startsWith('http://') || url.startsWith('https://')) {
        const parsed = new URL(url)
        if (
          parsed.hostname === 'localhost' ||
          parsed.hostname === '127.0.0.1' ||
          parsed.hostname.startsWith('10.') ||
          parsed.hostname.startsWith('192.168.')
        ) {
          return parsed.pathname + parsed.search
        }
        return url
      }
    } catch {}
    return url.startsWith('/') ? url : `/${url}`
  }

  // Use dynamic banners or fallback to default
  const slides = banners.length > 0 ? banners.map((b, i) => {
    const hasCustomTitle = Boolean(b.title && b.title.trim().length > 0)
    const hasCustomSubtitle = Boolean(b.subtitle && b.subtitle.trim().length > 0)
    const hasText = hasCustomTitle || hasCustomSubtitle

    return {
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      hasText,
      image: b.image || '/saree-banner.jpg',
      theme: i % 2 === 0 ? 'saree' : 'cocopeat',
      cta: {
        text: b.ctaText || (hasText ? 'Explore Collection' : ''),
        href: cleanHref(b.link),
      },
      badge: hasCustomTitle ? (b.badge || 'Curated Heritage Edition') : '',
      gradient: i % 2 === 0 
        ? 'from-black/85 via-black/45 to-transparent' 
        : 'from-[#06241b]/90 via-[#06241b]/50 to-transparent',
    }
  }) : [
    {
      id: 'default-1',
      title: 'Heritage Silk Sarees of Salem',
      subtitle: 'Exquisite pure silk, zari borders, and soft daily cottons crafted for timeless elegance.',
      hasText: true,
      image: '/saree-banner.jpg',
      theme: 'saree',
      cta: {
        text: 'Explore Silk Sarees',
        href: '/clothes',
      },
      badge: 'Heritage Collection 2026',
      gradient: 'from-black/85 via-black/45 to-transparent',
    },
    {
      id: 'default-2',
      title: '100% Organic Farm Cocopeat',
      subtitle: 'RO washed, low EC growing medium straight from coconut groves of Tamil Nadu to your garden.',
      hasText: true,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1400&q=85',
      theme: 'cocopeat',
      cta: {
        text: 'Shop Cocopeat Blocks',
        href: '/coconut-products',
      },
      badge: 'Certified Organic Medium',
      gradient: 'from-[#06241b]/90 via-[#06241b]/50 to-transparent',
    }
  ]

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 6000)
    return () => clearInterval(interval)
  }, [isAutoPlaying, slides.length])

  const slide = slides[current] || slides[0]

  // Touch swipe handlers
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX)
    setTouchEndX(null)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return
    const diff = touchStartX - touchEndX
    if (diff > 45) {
      setCurrent((prev) => (prev + 1) % slides.length)
      setIsAutoPlaying(false)
    } else if (diff < -45) {
      setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
      setIsAutoPlaying(false)
    }
    setTouchStartX(null)
    setTouchEndX(null)
  }

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="relative w-full aspect-[16/10] sm:aspect-[21/9] md:h-[500px] lg:h-[580px] xl:h-[620px] overflow-hidden bg-stone-950 select-none group"
    >
      {/* Background Slides */}
      <div className="absolute inset-0">
        {slides.map((s, i) => {
          const isCurrent = i === current

          const SlideContent = (
            <div
              key={s.id}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={s.image}
                alt={s.title || 'DRS Traders Banner'}
                className={`absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-[7000ms] ease-out ${
                  isCurrent ? 'scale-105' : 'scale-100'
                }`}
                loading={i === 0 ? 'eager' : 'lazy'}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/saree-banner.jpg'
                }}
              />

              {/* Luxury Gradient Wash */}
              {s.hasText && (
                <>
                  <div className={`absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
                </>
              )}

              {/* Clean Floating Badge for Image-Only Banners */}
              {!s.hasText && s.cta.text && (
                <div className="absolute bottom-4 left-4 sm:bottom-8 sm:left-8 z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs sm:text-sm text-stone-900 bg-white/95 backdrop-blur-md shadow-2xl group-hover:scale-105 transition-transform">
                    <span>{s.cta.text}</span>
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              )}
            </div>
          )

          if (!s.hasText && s.cta.href) {
            return (
              <Link key={s.id} href={s.cta.href} className="block w-full h-full cursor-pointer">
                {SlideContent}
              </Link>
            )
          }

          return SlideContent
        })}
      </div>

      {/* Editorial Hero Content Overlay */}
      {slide.hasText && (
        <div className="relative z-20 h-full flex items-center pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pointer-events-auto">
            <div className="max-w-2xl">
              
              {/* Badge */}
              {slide.badge && (
                <div className="mb-3 sm:mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold text-amber-200 bg-black/40 border border-amber-400/30 backdrop-blur-md shadow-lg">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
                    {slide.badge}
                  </span>
                </div>
              )}

              {/* Title */}
              {slide.title && (
                <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white leading-[1.12] mb-3 sm:mb-5 drop-shadow-lg tracking-tight">
                  {slide.title}
                </h1>
              )}

              {/* Subtitle */}
              {slide.subtitle && (
                <p className="text-xs sm:text-base md:text-lg text-stone-200 mb-5 sm:mb-8 max-w-xl leading-relaxed drop-shadow line-clamp-2 sm:line-clamp-none font-normal">
                  {slide.subtitle}
                </p>
              )}

              {/* Dual Action CTAs */}
              <div className="flex flex-wrap items-center gap-3">
                {slide.cta.text && (
                  <Link
                    href={slide.cta.href}
                    className={`inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-medium text-xs sm:text-sm text-white transition-all duration-300 hover:scale-105 shadow-xl ${
                      slide.theme === 'saree'
                        ? 'saree-gradient hover:shadow-saree'
                        : 'cocopeat-gradient hover:shadow-cocopeat'
                    }`}
                  >
                    <span>{slide.cta.text}</span>
                    <ShoppingBag className="w-4 h-4 ml-0.5" />
                  </Link>
                )}

                <Link
                  href={slide.theme === 'saree' ? '/coconut-products' : '/clothes'}
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full font-medium text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 border border-white/25 backdrop-blur-md transition-all duration-300"
                >
                  <span>{slide.theme === 'saree' ? 'Shop Cocopeat' : 'Shop Sarees'}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Trust Micro-Pills */}
              <div className="hidden sm:flex items-center gap-3 mt-8">
                {['Direct Weaver Pricing', 'RO Washed Cocopeat', 'Pan-India Express'].map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 bg-black/30 backdrop-blur-md border border-white/15 rounded-full text-stone-300 text-[11px] font-medium"
                  >
                    ✓ {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modern Slide Controls & Indicators */}
      {slides.length > 1 && (
        <>
          {/* Slide Indicator Dots */}
          <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2 z-30">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrent(i)
                  setIsAutoPlaying(false)
                }}
                className={`transition-all duration-500 rounded-full ${
                  i === current
                    ? 'w-8 h-1.5 bg-amber-400 shadow-md'
                    : 'w-1.5 h-1.5 bg-white/40 hover:bg-white/70'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Left Arrow */}
          <button
            onClick={() => {
              setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 bg-black/30 hover:bg-black/60 text-white rounded-full backdrop-blur-md border border-white/15 transition-all hover:scale-105 active:scale-95 shadow-lg"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Right Arrow */}
          <button
            onClick={() => {
              setCurrent((prev) => (prev + 1) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2 sm:p-3 bg-black/30 hover:bg-black/60 text-white rounded-full backdrop-blur-md border border-white/15 transition-all hover:scale-105 active:scale-95 shadow-lg"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </section>
  )
}
