'use client'
import { useState, useEffect } from 'react'
import Link from 'next/link'
import { ChevronLeft, ChevronRight, ShoppingBag } from 'lucide-react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'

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
        text: b.ctaText || (hasText ? 'Shop Now' : ''),
        href: cleanHref(b.link),
      },
      badge: hasCustomTitle ? (b.badge || 'Featured Collection') : '',
      gradient: i % 2 === 0 ? 'from-black/80 via-black/40 to-transparent' : 'from-green-950/85 via-emerald-950/45 to-transparent',
    }
  }) : [
    {
      id: 'default',
      title: 'Welcome to DRS Traders',
      subtitle: 'Premium Clothes & Quality Coconut Products delivered Pan-India',
      hasText: true,
      image: '/saree-banner.jpg',
      theme: 'saree',
      cta: {
        text: 'Shop Now',
        href: '/clothes',
      },
      badge: 'Welcome to DRS Traders',
      gradient: 'from-black/80 via-black/40 to-transparent',
    }
  ]

  useEffect(() => {
    if (!isAutoPlaying || slides.length <= 1) return
    const interval = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [isAutoPlaying, slides.length])

  const slide = slides[current] || slides[0]

  // 3D Tilt effect on mouse movement for desktop
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 20 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 20 })
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ['5deg', '-5deg'])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ['-5deg', '5deg'])

  const handleMouseMove = (e: any) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const xPct = (e.clientX - rect.left) / rect.width - 0.5
    const yPct = (e.clientY - rect.top) / rect.height - 0.5
    x.set(xPct)
    y.set(yPct)
  }
  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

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
      // Swiped left -> next
      setCurrent((prev) => (prev + 1) % slides.length)
      setIsAutoPlaying(false)
    } else if (diff < -45) {
      // Swiped right -> previous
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
      className="relative w-full aspect-[16/9] sm:aspect-[21/9] md:h-[480px] lg:h-[540px] xl:h-[600px] overflow-hidden bg-gray-950 select-none group"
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
                className="absolute inset-0 w-full h-full object-cover object-center"
                loading={i === 0 ? 'eager' : 'lazy'}
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).src = '/saree-banner.jpg'
                }}
              />

              {/* Only apply dark gradient if slide has custom text overlay */}
              {s.hasText && (
                <>
                  <div className={`absolute inset-0 bg-gradient-to-r ${s.gradient}`} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                </>
              )}

              {/* If banner has NO text overlay but has a CTA text, show sleek interactive floating button */}
              {!s.hasText && s.cta.text && (
                <div className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6 z-20 pointer-events-none">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-5 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-xs sm:text-sm text-white bg-black/70 backdrop-blur-md border border-white/20 shadow-xl group-hover:scale-105 transition-transform">
                    <span>{s.cta.text}</span>
                    <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-0.5" />
                  </span>
                </div>
              )}
            </div>
          )

          // If no text, the whole banner image itself is a link to the destination!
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

      {/* Hero Content with 3D Depth (Only rendered when slide has text overlay) */}
      {slide.hasText && (
        <div className="relative z-20 h-full flex items-center pointer-events-none">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full pointer-events-auto">
            <motion.div
              className="max-w-2xl transform-gpu"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            >
              {/* Badge */}
              {slide.badge && (
                <motion.div
                  key={`badge-${current}`}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                  style={{ transform: 'translateZ(50px)' }}
                >
                  <span
                    className={`inline-block px-2.5 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-[10px] sm:text-xs font-bold text-white mb-2 sm:mb-4 backdrop-blur-md shadow-lg ${
                      slide.theme === 'saree'
                        ? 'bg-gradient-to-r from-pink-500/80 to-purple-600/80 border border-pink-400/30'
                        : 'bg-gradient-to-r from-green-600/80 to-emerald-700/80 border border-green-400/30'
                    }`}
                  >
                    ✨ {slide.badge}
                  </span>
                </motion.div>
              )}

              {/* Title */}
              {slide.title && (
                <motion.h1
                  key={`title-${current}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  style={{ transform: 'translateZ(90px)', textShadow: '0 8px 30px rgba(0,0,0,0.6)' }}
                  className="font-display text-xl sm:text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-2 sm:mb-4 drop-shadow-2xl"
                >
                  {slide.title}
                </motion.h1>
              )}

              {/* Subtitle */}
              {slide.subtitle && (
                <motion.p
                  key={`desc-${current}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="text-xs sm:text-base md:text-lg text-white/90 mb-3 sm:mb-6 max-w-xl leading-relaxed drop-shadow line-clamp-2 sm:line-clamp-none"
                >
                  {slide.subtitle}
                </motion.p>
              )}

              {/* Single CTA Button */}
              {slide.cta.text && (
                <motion.div
                  key={`btns-${current}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="flex flex-wrap gap-3"
                >
                  <Link
                    href={slide.cta.href}
                    className={`inline-flex items-center gap-2 px-4 py-2 sm:px-6 sm:py-3.5 rounded-xl font-bold text-xs sm:text-base text-white transition-all duration-200 hover:scale-105 shadow-xl ${
                      slide.theme === 'saree'
                        ? 'saree-gradient hover:shadow-saree'
                        : 'cocopeat-gradient hover:shadow-cocopeat'
                    }`}
                  >
                    <span>{slide.cta.text}</span>
                    <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4 ml-1" />
                  </Link>
                </motion.div>
              )}

              {/* Feature Pills (visible on larger screens to avoid mobile clutter) */}
              <motion.div
                key={`tags-${current}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8, delay: 0.5 }}
                className="hidden sm:flex flex-wrap gap-2.5 mt-6"
              >
                {['UPI & COD Available', 'Pan-India Delivery', 'Easy 7-Day Returns'].map((badge) => (
                  <span
                    key={badge}
                    className="px-3 py-1 bg-black/40 backdrop-blur-md border border-white/20 rounded-full text-white/90 text-xs font-medium"
                  >
                    ✓ {badge}
                  </span>
                ))}
              </motion.div>
            </motion.div>
          </div>
        </div>
      )}

      {/* Carousel Dots & Controls */}
      {slides.length > 1 && (
        <>
          <div className="absolute bottom-2.5 sm:bottom-4 md:bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 sm:gap-2 z-30">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => {
                  setCurrent(i)
                  setIsAutoPlaying(false)
                }}
                className={`rounded-full transition-all duration-300 ${
                  i === current
                    ? 'w-6 sm:w-8 h-1.5 sm:h-2.5 bg-white shadow-lg'
                    : 'w-1.5 sm:w-2.5 h-1.5 sm:h-2.5 bg-white/50 hover:bg-white'
                }`}
                aria-label={`Go to slide ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => {
              setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-30 p-1.5 sm:p-2.5 bg-black/40 hover:bg-black/70 backdrop-blur-md rounded-full text-white transition-all hover:scale-105 active:scale-95 shadow-md"
            aria-label="Previous slide"
          >
            <ChevronLeft className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>

          <button
            onClick={() => {
              setCurrent((prev) => (prev + 1) % slides.length)
              setIsAutoPlaying(false)
            }}
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 p-1.5 sm:p-2.5 bg-black/40 hover:bg-black/70 backdrop-blur-md rounded-full text-white transition-all hover:scale-105 active:scale-95 shadow-md"
            aria-label="Next slide"
          >
            <ChevronRight className="w-4 h-4 sm:w-6 sm:h-6" />
          </button>
        </>
      )}
    </section>
  )
}
