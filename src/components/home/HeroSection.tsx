'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { 
  ChevronLeft, 
  ChevronRight, 
  ShoppingBag, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  Star,
  CheckCircle2,
  Leaf
} from 'lucide-react'

export default function HeroSection({ banners = [] }: { banners?: any[] }) {
  const [current, setCurrent] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)

  // Touch swipe support for mobile devices
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)

  const cleanHref = (url?: string, fallback: string = '/clothes') => {
    if (!url || typeof url !== 'string' || !url.trim()) return fallback
    let clean = url.trim()
    try {
      if (clean.startsWith('http://') || clean.startsWith('https://')) {
        const parsed = new URL(clean)
        clean = parsed.pathname + parsed.search
      }
    } catch {}
    if (!clean.startsWith('/')) clean = `/${clean}`
    if (clean === '/sarees' || clean.startsWith('/sarees?')) {
      clean = clean.replace('/sarees', '/clothes')
    }
    if (clean === '/cocopeat' || clean.startsWith('/cocopeat?')) {
      clean = clean.replace('/cocopeat', '/coconut-products')
    }
    return clean || fallback
  }

  // Pre-curated luxury slides or dynamic banners from database
  const slides = banners.length > 0 ? banners.map((b, i) => {
    const hasCustomTitle = Boolean(b.title && b.title.trim().length > 0)
    const hasCustomSubtitle = Boolean(b.subtitle && b.subtitle.trim().length > 0)
    const hasText = hasCustomTitle || hasCustomSubtitle
    const defaultDestination = i % 2 === 0 ? '/clothes' : '/coconut-products'

    return {
      id: b.id,
      title: b.title || '',
      subtitle: b.subtitle || '',
      hasText,
      image: b.image || (i % 2 === 0 ? '/saree-banner.jpg' : 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1400&q=85'),
      theme: i % 2 === 0 ? 'saree' : 'cocopeat',
      cta: {
        text: b.ctaText || (hasText ? 'Explore Collection' : ''),
        href: cleanHref(b.link, defaultDestination),
      },
      badge: hasCustomTitle ? (b.badge || 'Curated Heritage Edition') : '',
      gradient: i % 2 === 0 
        ? 'from-[#0b0414]/90 via-[#0b0414]/55 to-transparent' 
        : 'from-[#041c14]/90 via-[#041c14]/55 to-transparent',
    }
  }) : [
    {
      id: 'default-1',
      title: "Salem's Masterpiece Clothes Collection",
      subtitle: 'Pure cotton & silk Shirts, authentic Sarees, tailored Pants & traditional Vestis — crafted with generations of handloom expertise in Salem, Tamil Nadu.',
      hasText: true,
      image: '/saree-banner.jpg',
      theme: 'saree',
      cta: {
        text: 'Explore Clothes',
        href: '/clothes',
      },
      badge: '👗 Shirt • Saree • Pant • Vesti',
      gradient: 'from-[#0b0414]/92 via-[#0b0414]/60 to-transparent',
    },
    {
      id: 'default-2',
      title: '100% Farm-Fresh Coconut Products',
      subtitle: 'Triple RO washed Cocopeat Bricks, Cocopeat Powder, Fresh Coconuts, Wood-Chekku Coconut Oil & Eco Scrubbers straight from Tamil Nadu.',
      hasText: true,
      image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1400&q=85',
      theme: 'cocopeat',
      cta: {
        text: 'Explore Coconut Products',
        href: '/coconut-products',
      },
      badge: '🥥 Cocopeat Bricks • Powder • Coconut • Oil • Scrubber',
      gradient: 'from-[#041c14]/92 via-[#041c14]/60 to-transparent',
    },
    {
      id: 'default-3',
      title: 'Direct Manufacturer Pricing & Fast Shipping',
      subtitle: 'Direct from Salem weavers and agricultural producers to your doorstep with tracked pan-India delivery, UPI & COD options.',
      hasText: true,
      image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=1400&q=85',
      theme: 'saree',
      cta: {
        text: 'Shop Best Sellers',
        href: '/clothes',
      },
      badge: '✨ Pan-India Express Delivery',
      gradient: 'from-[#14061a]/92 via-[#14061a]/60 to-transparent',
    }
  ]

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 6500)
    return () => clearInterval(interval)
  }, [isAutoPlaying, slides.length])

  const slide = slides[current] || slides[0]

  // Touch swipe gesture handlers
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
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      className="relative w-full aspect-[16/11] sm:aspect-[21/9] md:h-[520px] lg:h-[600px] xl:h-[640px] overflow-hidden bg-stone-950 select-none group"
    >
      {/* 1. LAYERED BACKGROUND SLIDES WITH KEN BURNS MOTION */}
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
                alt={s.title || 'DRS Traders Luxury Hero'}
                className={`absolute inset-0 w-full h-full object-cover object-center transform transition-transform duration-[8000ms] ease-out ${
                  isCurrent ? 'scale-105' : 'scale-100'
                }`}
                loading={i === 0 ? 'eager' : 'lazy'}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/saree-banner.jpg'
                }}
              />

              {/* Luxury Gradient Vignettes */}
              {s.hasText && (
                <>
                  <div className={`absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
                </>
              )}

              {/* Floating Badge for Image-Only Slides */}
              {!s.hasText && s.cta.text && (
                <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-bold text-xs sm:text-sm text-stone-900 bg-white/95 backdrop-blur-md shadow-2xl group-hover:scale-105 transition-transform">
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

      {/* 2. EDITORIAL HERO TEXT OVERLAY (E-COMMERCE SHOWCASE) */}
      {slide.hasText && (
        <div className="relative z-20 h-full flex items-center pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pointer-events-auto">
            <div className="max-w-2xl lg:max-w-3xl">
              
              {/* Badge */}
              {slide.badge && (
                <div className="mb-3 sm:mb-4">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-200 bg-black/50 border border-amber-400/40 backdrop-blur-md shadow-xl">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    {slide.badge}
                  </span>
                </div>
              )}

              {/* Grand Headline with Gold / Pink Shimmer */}
              {slide.title && (
                <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold text-white leading-[1.1] mb-3 sm:mb-6 drop-shadow-xl tracking-tight">
                  {slide.title}
                </h1>
              )}

              {/* Subtitle */}
              {slide.subtitle && (
                <p className="text-xs sm:text-base md:text-lg text-stone-200 mb-6 sm:mb-9 max-w-xl leading-relaxed drop-shadow line-clamp-2 sm:line-clamp-none font-normal">
                  {slide.subtitle}
                </p>
              )}

              {/* Dual Action Conversion Docks */}
              <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                {slide.cta.text && (
                  <Link
                    href={slide.cta.href}
                    className={`inline-flex items-center gap-2.5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full font-bold text-xs sm:text-sm text-white transition-all duration-300 hover:scale-105 active:scale-95 shadow-xl ${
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
                  className="inline-flex items-center gap-2 px-6 sm:px-7 py-3.5 sm:py-4 rounded-full font-semibold text-xs sm:text-sm text-white bg-white/10 hover:bg-white/20 border border-white/30 backdrop-blur-md transition-all duration-300 shadow-md hover:border-white/50"
                >
                  {slide.theme === 'saree' ? (
                    <>
                      <Leaf className="w-4 h-4 text-emerald-400" />
                      <span>Explore Organic Cocopeat</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span>Explore Silk Sarees</span>
                    </>
                  )}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {/* Trust Micro-Metrics Bar */}
              <div className="hidden sm:flex flex-wrap items-center gap-3 mt-8 pt-6 border-t border-white/10">
                <div className="flex items-center gap-1.5 px-3 py-1 bg-black/40 backdrop-blur-md border border-white/15 rounded-full text-stone-200 text-xs font-semibold">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>4.9 / 5 Rating (1,200+ Buyers)</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-black/40 backdrop-blur-md border border-white/15 rounded-full text-stone-200 text-xs font-semibold">
                  <Truck className="w-3.5 h-3.5 text-blue-400" />
                  <span>Pan-India Express Dispatch</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-black/40 backdrop-blur-md border border-white/15 rounded-full text-stone-200 text-xs font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>UPI & Cash on Delivery</span>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 3. INTERACTIVE SLIDE CONTROLS & PROGRESS */}
      {slides.length > 1 && (
        <>
          {/* Progress Bar Dots */}
          <div className="absolute bottom-5 sm:bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-30">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrent(i)
                  setIsAutoPlaying(false)
                }}
                className={`transition-all duration-500 rounded-full ${
                  i === current
                    ? 'w-10 h-2 bg-gradient-to-r from-amber-400 to-fuchsia-500 shadow-lg'
                    : 'w-2 h-2 bg-white/40 hover:bg-white/70'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Left Arrow Navigation */}
          <button
            onClick={() => {
              setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3.5 bg-black/35 hover:bg-black/70 text-white rounded-full backdrop-blur-md border border-white/20 transition-all hover:scale-110 active:scale-95 shadow-2xl opacity-70 group-hover:opacity-100"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>

          {/* Right Arrow Navigation */}
          <button
            onClick={() => {
              setCurrent((prev) => (prev + 1) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-30 p-2.5 sm:p-3.5 bg-black/35 hover:bg-black/70 text-white rounded-full backdrop-blur-md border border-white/20 transition-all hover:scale-110 active:scale-95 shadow-2xl opacity-70 group-hover:opacity-100"
            aria-label="Next slide"
          >
            <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </>
      )}
    </section>
  )
}
