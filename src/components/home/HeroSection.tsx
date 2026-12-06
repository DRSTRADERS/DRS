'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { motion, AnimatePresence } from 'framer-motion'
import {
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Truck,
  Star,
  ShieldCheck,
  Search,
  Sparkles,
  Pause,
  Play,
} from 'lucide-react'
import { openSpotlightSearch } from '@/components/ui/SpotlightSearchModal'

export default function HeroSection({ banners = [] }: { banners?: any[] }) {
  const [current, setCurrent] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [heroSearch, setHeroSearch] = useState('')
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)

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
    if (!isAutoPlaying || slides.length <= 1) return
    const interval = setInterval(() => setCurrent((p) => (p + 1) % slides.length), 6000)
    return () => clearInterval(interval)
  }, [isAutoPlaying, slides.length])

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
    <section aria-label="Featured Saree Collections">
      <div
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className="relative w-full aspect-[16/9] sm:aspect-[2.34/1] md:aspect-auto md:h-[500px] lg:h-[560px] xl:h-[620px] overflow-hidden bg-stone-900 select-none group"
      >
      {/* Background Slides */}
      <div className="absolute inset-0">
        {slides.map((s, i) => (
          <div
            key={s.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
              i === current ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            <Link href={s.cta.href} className="absolute inset-0 block" aria-label={s.title || 'Shop Collection'}>
              <picture className="w-full h-full block">
                {(s.image === '/images/hero-banner.jpg' || s.image.includes('hero-banner')) && (
                  <source media="(max-width: 640px)" srcSet="/images/hero-banner-mobile.jpg" />
                )}
                <img
                  src={s.image}
                  alt={s.title || 'DRS Traders'}
                  style={{ transitionDuration: '8000ms' }}
                  className={`w-full h-full object-cover object-center sm:transform sm:transition-transform sm:ease-out ${
                    i === current ? 'sm:scale-105' : 'sm:scale-100'
                  }`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  fetchPriority={i === 0 ? 'high' : 'low'}
                  decoding={i === 0 ? 'sync' : 'async'}
                  onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/saree-banner.jpg' }}
                />
              </picture>
            </Link>

            {/* Gradient Overlay - Desktop only to keep mobile banner 100% visible and un-obscured */}
            <div className={`hidden sm:block absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
            <div className="hidden sm:block absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20 pointer-events-none" />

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
        ))}
      </div>

      {/* Mobile Floating Shop Badge (Only if slide has dynamic text, so Canva graphics remain clean) */}
      {slide.hasText && slide.cta.text && (
        <div className="sm:hidden absolute bottom-2.5 right-3 z-30 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold bg-amber-400 text-stone-950 shadow-lg border border-amber-300">
            {slide.cta.text} <ArrowRight className="w-3 h-3" />
          </span>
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
                transition={{ duration: 0.5 }}
                className="max-w-2xl"
              >
                {/* Title */}
                {slide.title && (
                  <motion.h1
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-[1.1] mb-4 sm:mb-5 tracking-tight"
                  >
                    {slide.title}
                  </motion.h1>
                )}

                {/* Subtitle */}
                {slide.subtitle && (
                  <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.25 }}
                    className="text-sm sm:text-base md:text-lg text-stone-200/90 mb-6 sm:mb-8 max-w-lg leading-relaxed"
                  >
                    {slide.subtitle}
                  </motion.p>
                )}

                {/* CTA Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4 }}
                  className="flex flex-wrap items-center gap-3"
                >
                  {slide.cta.text && (
                    <Link
                      href={slide.cta.href}
                      className={`inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-semibold text-sm text-white transition-all duration-300 hover:scale-[1.03] active:scale-[0.98] shadow-lg ${
                        slide.theme === 'clothes'
                          ? 'saree-gradient hover:shadow-saree'
                          : 'cocopeat-gradient hover:shadow-cocopeat'
                      }`}
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{slide.cta.text}</span>
                    </Link>
                  )}

                  <Link
                    href="/sarees?filter=bestsellers"
                    className="inline-flex items-center gap-2 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-medium text-sm text-white bg-white/10 hover:bg-white/20 border border-amber-300/35 hover:border-amber-300/60 backdrop-blur-sm transition-all duration-300"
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
                    { icon: Star, text: '4.9 / 5 Rating', color: 'text-amber-400', fill: true },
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
          {/* Dots */}
          <div className="absolute bottom-2 sm:bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-30">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={`rounded-full transition-all duration-400 ${
                  i === current
                    ? 'w-5 sm:w-8 h-1.5 sm:h-2 bg-amber-400 shadow-md'
                    : 'w-1.5 sm:w-2 h-1.5 sm:h-2 bg-white/40 hover:bg-white/60'
                }`}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

          {/* Pause / Play Carousel Control (WCAG 2.2.2) */}
          <button
            type="button"
            onClick={() => setIsAutoPlaying((prev) => !prev)}
            className="absolute bottom-2 right-3 sm:bottom-5 sm:right-6 z-30 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/55 hover:bg-black/80 text-white text-[10px] font-semibold backdrop-blur-md border border-white/20 transition-colors"
            aria-label={isAutoPlaying ? 'Pause featured saree banner slideshow' : 'Play featured saree banner slideshow'}
          >
            {isAutoPlaying ? <Pause className="w-3 h-3 text-amber-300" /> : <Play className="w-3 h-3 text-amber-300" />}
            <span className="hidden sm:inline">{isAutoPlaying ? 'Pause' : 'Play'}</span>
          </button>

          {/* Arrows */}
          <button
            onClick={goPrev}
            className="hidden sm:flex absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-30 p-2.5 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={goNext}
            className="hidden sm:flex absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-30 p-2.5 bg-black/30 hover:bg-black/50 text-white rounded-full backdrop-blur-sm border border-white/10 transition-all opacity-0 group-hover:opacity-100"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </>
      )}
      </div>

      {/* ─── Hero Instant Boutique Search & Quick-Grab Dock ─── */}
      <div className="relative z-30 bg-gradient-to-r from-[#190324] via-[#2c0640] to-[#190324] border-t border-amber-400/35 px-3 sm:px-6 lg:px-8 py-3.5 sm:py-4 shadow-[0_12px_35px_rgba(18,2,28,0.35)]">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Interactive Hero Search Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              openSpotlightSearch(heroSearch.trim())
            }}
            className="relative flex-1 max-w-xl"
          >
            <Search className="w-4 h-4 text-amber-300 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={heroSearch}
              onChange={(e) => setHeroSearch(e.target.value)}
              onFocus={() => {
                if (!heroSearch.trim()) openSpotlightSearch()
              }}
              placeholder="Search Kanchipuram bridal silk, Kubera pattu, Banarasi, zari..."
              aria-label="Quick search sarees"
              className="w-full pl-11 pr-28 py-2.5 sm:py-3 rounded-full bg-white/12 hover:bg-white/16 focus:bg-white text-xs sm:text-sm text-white focus:text-stone-900 placeholder:text-amber-100/75 focus:placeholder:text-stone-400 border border-amber-400/40 focus:border-amber-300 focus:outline-none focus:ring-2 focus:ring-amber-400/35 transition-colors shadow-inner"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-amber-300 via-amber-400 to-amber-500 text-stone-950 text-[11px] sm:text-xs font-extrabold tracking-wide hover:brightness-105 transition-all shadow"
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Find Sarees</span>
            </button>
          </form>

          {/* 1-Tap Audience Grab Chips */}
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0" style={{ scrollbarWidth: 'none' }}>
            {[
              { label: 'Kanchipuram Silk', href: '/sarees?collection=kanchipuram' },
              { label: 'Kubera Pattu', href: '/sarees?collection=kubera-pattu' },
              { label: 'Banarasi Botty', href: '/sarees?collection=banarasi' },
              { label: 'Linen & Cotton', href: '/sarees?collection=linen-cotton' },
              { label: 'Under ₹1,500', href: '/sarees?maxPrice=1500' },
              { label: 'Bestsellers', href: '/sarees?filter=bestsellers' },
            ].map((chip) => (
              <Link
                key={chip.label}
                href={chip.href}
                className="flex-shrink-0 px-3 py-1.5 rounded-full text-[11px] font-bold bg-white/[0.08] hover:bg-amber-400 text-amber-100 hover:text-stone-950 border border-amber-400/30 hover:border-amber-300 transition-colors whitespace-nowrap"
              >
                {chip.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
