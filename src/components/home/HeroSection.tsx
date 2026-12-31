'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Truck,
  Star,
  ShieldCheck,
  Pause,
  Play,
} from 'lucide-react'

export default function HeroSection({ banners = [] }: { banners?: any[] }) {
  const prefersReduced = useReducedMotion()
  const [current, setCurrent] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [isUserPaused, setIsUserPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)
  const [tallSlides, setTallSlides] = useState<Record<string, boolean>>({})

  const cleanHref = (url?: string, fallback: string = '/sarees') => {
    if (!url || typeof url !== 'string' || !url.trim()) return fallback
    let clean = url.trim()
    try {
      if (clean.startsWith('http://') || clean.startsWith('https://')) {
        const parsed = new URL(clean)
        clean = parsed.pathname + parsed.search
      }
    } catch {}
    if (!clean.startsWith('/')) clean = `/${clean}`
    if (clean === '/clothes' || clean.startsWith('/clothes?')) clean = clean.replace('/clothes', '/sarees')
    if (clean.includes('coconut') || clean.includes('cocopeat')) return '/sarees'
    return clean || fallback
  }

  const slides = banners.length > 0
    ? banners.map((b, i) => {
        const hasText = Boolean(b.title?.trim() || b.subtitle?.trim())
        return {
          id: b.id,
          title: b.title || '',
          subtitle: b.subtitle || '',
          hasText,
          image: b.image || '/saree-banner.jpg',
          theme: 'clothes',
          cta: { text: b.ctaText || (hasText ? 'Explore Sarees' : ''), href: cleanHref(b.link, '/sarees') },
          gradient: i % 2 === 0
            ? 'from-[#1a0526]/90 via-[#2a083b]/55 to-transparent'
            : 'from-[#28071e]/90 via-[#3b0c2e]/50 to-transparent',
        }
      })
    : [
        {
          id: 'default-1',
          title: 'Royal Kanchipuram & Salem Silk Sarees',
          subtitle: 'Heirloom Zari Kanchivaram, Banarasi Semi-Katan, Kubera Pattu & Linen Cotton Sarees direct from weavers.',
          hasText: true,
          image: '/saree-banner.jpg',
          theme: 'clothes',
          cta: { text: 'Shop Saree Boutique', href: '/sarees' },
          gradient: 'from-[#1a0526]/90 via-[#2d0940]/55 to-transparent',
        },
        {
          id: 'default-2',
          title: 'Festive & Bridal Zari Weaves',
          subtitle: 'Hand-finished borders, luminous silk drape, and pan-India insured courier delivery from Salem.',
          hasText: true,
          image: '/saree-banner.jpg',
          theme: 'clothes',
          cta: { text: 'View Bestsellers', href: '/sarees?filter=bestsellers' },
          gradient: 'from-[#28071e]/90 via-[#420c2c]/50 to-transparent',
        },
      ]

  useEffect(() => {
    if (prefersReduced || isUserPaused || !isAutoPlaying || slides.length <= 1) return
    const interval = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 6000)
    return () => clearInterval(interval)
  }, [prefersReduced, isUserPaused, isAutoPlaying, slides.length])

  const slide = slides[current] || slides[0]

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.targetTouches[0].clientX)
    setTouchEndX(null)
  }
  const handleTouchMove = (e: React.TouchEvent) => setTouchEndX(e.targetTouches[0].clientX)
  const handleTouchEnd = () => {
    if (touchStartX === null || touchEndX === null) return
    const diff = touchStartX - touchEndX
    if (diff > 50) { setCurrent((p) => (p + 1) % slides.length); setIsAutoPlaying(false) }
    else if (diff < -50) { setCurrent((p) => (p - 1 + slides.length) % slides.length); setIsAutoPlaying(false) }
    setTouchStartX(null)
    setTouchEndX(null)
  }

  const goTo = (i: number) => { setCurrent(i); setIsAutoPlaying(false) }
  const goNext = () => { setCurrent((p) => (p + 1) % slides.length); setIsAutoPlaying(false) }
  const goPrev = () => { setCurrent((p) => (p - 1 + slides.length) % slides.length); setIsAutoPlaying(false) }

  return (
    <section
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseEnter={() => setIsAutoPlaying(false)}
      onMouseLeave={() => setIsAutoPlaying(true)}
      className={`relative w-full overflow-hidden bg-[#12021c] select-none group ${
        slide.hasText
          ? 'min-h-[210px] aspect-[16/9] sm:aspect-auto sm:h-[420px] md:h-[490px] lg:h-[560px] xl:h-[620px]'
          : ''
      }`}
    >
      {/* Background Slides */}
      <div className={slide.hasText ? 'absolute inset-0' : 'relative w-full'}>
        {slides.map((s, i) => {
          const isCurrent = i === current
          const fitMode = !s.hasText
          const isTall = Boolean(tallSlides[s.id])
          return (
            <div
              key={s.id}
              className={`transition-opacity duration-1000 ease-in-out ${
                fitMode
                  ? isCurrent
                    ? 'relative w-full opacity-100 z-10'
                    : 'absolute inset-0 opacity-0 z-0 pointer-events-none'
                  : `absolute inset-0 ${isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'}`
              }`}
            >
              {fitMode && isTall && (
                <img
                  src={s.image}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-45 pointer-events-none"
                  onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
                />
              )}
              <Link
                href={s.cta.href}
                className={fitMode ? 'relative z-10 block w-full' : 'absolute inset-0 block'}
                aria-label={s.title || 'Shop Collection'}
              >
                <picture className={fitMode ? 'w-full block' : 'w-full h-full block'}>
                  {(s.image === '/images/hero-banner.jpg' || s.image.includes('hero-banner')) && (
                    <source media="(max-width: 640px)" srcSet="/images/hero-banner-mobile.jpg" />
                  )}
                  <img
                    src={s.image}
                    alt={s.title || 'DRS Traders'}
                    className={
                      fitMode
                        ? isTall
                          ? 'w-full h-auto max-h-[75dvh] object-contain object-center block mx-auto'
                          : 'w-full h-auto block object-center'
                        : 'w-full h-full object-cover object-center'
                    }
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'low'}
                    decoding="async"
                    onLoad={(e) => {
                      const img = e.currentTarget
                      if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                        const aspect = img.naturalWidth / img.naturalHeight
                        if (aspect < 1.5 && !tallSlides[s.id]) {
                          setTallSlides((prev) => ({ ...prev, [s.id]: true }))
                        }
                      }
                    }}
                    onError={(e) => {
                      const img = e.currentTarget as HTMLImageElement
                      img.onerror = null
                      img.src = '/saree-banner.jpg'
                    }}
                  />
                </picture>
              </Link>

              {/* Gradient Overlay - Only when banner has headline text */}
              {s.hasText && (
                <>
                  <div className={`hidden sm:block absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
                  <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />
                </>
              )}

              {/* Image-only badge for desktop */}
              {!s.hasText && s.cta.text && (
                <div className="hidden sm:block absolute bottom-6 left-6 sm:bottom-10 sm:left-10 z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-2 px-5 py-3 rounded-full font-semibold text-sm text-stone-900 bg-white/95 backdrop-blur-md shadow-xl">
                    {s.cta.text}
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* Mobile Floating Overlay & CTA (Only when slide has text, keeping image-only banners uncropped) */}
      {slide.hasText && (
        <div className="sm:hidden absolute inset-x-0 bottom-0 z-20 p-4 pt-10 bg-gradient-to-t from-[#12021c]/95 via-[#12021c]/70 to-transparent pointer-events-none">
          {slide.title && (
            <p className="font-serif text-base font-bold text-white leading-tight line-clamp-2 drop-shadow mb-2">
              {slide.title}
            </p>
          )}
          {slide.cta.text && (
            <Link
              href={slide.cta.href}
              className="pointer-events-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-[11px] font-bold bg-amber-300 text-stone-950 shadow-lg"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{slide.cta.text}</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      )}

      {/* Hero Content (Desktop) */}
      {slide.hasText && (
        <div className="hidden sm:flex relative z-20 h-full items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                className="max-w-2xl"
              >
                {/* Editorial Eyebrow */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-amber-300/30 backdrop-blur-md text-[11px] font-semibold uppercase tracking-[0.18em] text-amber-200 mb-4"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300" />
                  <span>Salem &amp; Elampillai Loom Heritage</span>
                </motion.div>

                {/* Title */}
                {slide.title && (
                  <motion.h1
                    initial={prefersReduced ? false : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
                    className="font-serif text-[clamp(1.85rem,3vw+0.75rem,3.6rem)] font-bold text-white leading-[1.08] mb-3 sm:mb-4 tracking-tight"
                  >
                    {slide.title}
                  </motion.h1>
                )}

                {/* Subtitle */}
                {slide.subtitle && (
                  <motion.p
                    initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.55, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
                    className="text-sm sm:text-base md:text-lg text-stone-200/90 mb-6 sm:mb-8 max-w-lg leading-relaxed"
                  >
                    {slide.subtitle}
                  </motion.p>
                )}

                {/* CTA Buttons */}
                <motion.div
                  initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center gap-3"
                >
                  {slide.cta.text && (
                    <Link
                      href={slide.cta.href}
                      className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-semibold text-sm bg-amber-300 hover:bg-amber-200 text-stone-950 transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] shadow-lg"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{slide.cta.text}</span>
                    </Link>
                  )}

                  <Link
                    href="/sarees?filter=bestsellers"
                    className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-medium text-sm text-white bg-white/10 hover:bg-white/20 border border-white/25 hover:border-amber-300/60 backdrop-blur-sm transition-all duration-300"
                  >
                    <span>Signature Bestsellers</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </motion.div>

                {/* Trust Badges */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, delay: 0.6 }}
                  className="hidden sm:flex items-center gap-3 mt-8 pt-5 border-t border-white/10"
                >
                  {[
                    { icon: Star, text: 'Direct Salem Looms', color: 'text-amber-400', fill: true },
                    { icon: Truck, text: 'Pan-India Delivery', color: 'text-blue-400', fill: false },
                    { icon: ShieldCheck, text: 'UPI & COD Available', color: 'text-emerald-400', fill: false },
                  ].map(({ icon: Icon, text, color, fill }) => (
                    <div
                      key={text}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-black/30 backdrop-blur-sm border border-white/10 rounded-full text-stone-300 text-xs font-medium"
                    >
                      <Icon className={`w-3.5 h-3.5 ${color} ${fill ? 'fill-current' : ''}`} />
                      <span>{text}</span>
                    </div>
                  ))}
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Slide Controls */}
      {slides.length > 1 && (
        <>
          {/* Dots & Pause/Play Control (WCAG 2.2.2) */}
          <div className="absolute bottom-2 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-30 bg-black/25 backdrop-blur-md px-2.5 py-1.5 rounded-full border border-white/10">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-400 ${
                  i === current
                    ? 'w-5 sm:w-8 h-1.5 sm:h-2 bg-amber-400 shadow-md'
                    : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
            <button
              type="button"
              onClick={() => {
                setIsUserPaused((prev) => {
                  const next = !prev
                  setIsAutoPlaying(!next)
                  return next
                })
              }}
              aria-label={isUserPaused ? 'Play banner slideshow' : 'Pause banner slideshow'}
              className="ml-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-white/85 hover:text-amber-300 hover:bg-white/15 transition-colors"
            >
              {isUserPaused ? <Play className="w-3 h-3 fill-current" /> : <Pause className="w-3 h-3" />}
            </button>
          </div>

          {/* Arrows */}
          <button
            onClick={goPrev}
            className="hidden sm:flex absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 items-center justify-center bg-black/35 hover:bg-black/55 text-white rounded-full backdrop-blur-sm border border-white/15 transition-all sm:opacity-80 md:opacity-0 md:group-hover:opacity-100"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goNext}
            className="hidden sm:flex absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 w-11 h-11 items-center justify-center bg-black/35 hover:bg-black/55 text-white rounded-full backdrop-blur-sm border border-white/15 transition-all sm:opacity-80 md:opacity-0 md:group-hover:opacity-100"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
    </section>
  )
}
