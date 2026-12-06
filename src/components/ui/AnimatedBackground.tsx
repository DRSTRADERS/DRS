'use client'

import { memo } from 'react'

/**
 * AnimatedBackground — DRS TRADERS Royal Kanchipuram Silk & Zari Motion v4
 *
 * Pure Saree Boutique Visual System:
 * 1. Draped Silk Folds & Pallu Ribbons: Wide undulating silk waves gliding seamlessly
 *    in multi-depth parallax across the viewport (Magenta, Sindoor Crimson, Temple Gold, Plum).
 * 2. Moving Zari Brocade Shimmer Rays: Diagonal golden & ruby sheen beams sweeping smoothly
 *    like sunlight glancing across authentic Kanchipuram and Banarasi silk threads.
 * 3. Gliding Kanchipuram Zari Lattice: Bespoke fine-line temple diamonds, korvai borders,
 *    and golden zari dots drifting effortlessly in slow motion.
 * 4. Velvet Silk Aurora Nebulae & 24K Zari Sparkles: Floating motes + twinkling diamond stars.
 *
 * Performance & Accessibility:
 * - 100% GPU-composited (`transform: translate3d(...)`, `opacity`) -> silky 60fps & CLS = 0.
 * - Automatically pauses all motion under `@media (prefers-reduced-motion: reduce)`.
 */
function AnimatedBackgroundComponent() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(145deg, #FDEEF9 0%, #FFF7EB 30%, #F9ECFF 64%, #FFF1E4 100%)',
      }}
    >
      {/* ══════════════════════════════════════════════════
          LAYER 1 — Silk Velvet Aurora Nebulae (Saree Jewel Palette)
         ══════════════════════════════════════════════════ */}

      {/* 1A. Royal Kanchipuram Magenta Aurora — top-left */}
      <div
        className="absolute -top-44 -left-44 w-[720px] h-[720px] md:w-[980px] md:h-[980px] rounded-full will-change-transform animate-premium-orb-1"
        style={{
          background:
            'radial-gradient(circle at 42% 42%, rgba(162,28,175,0.28) 0%, rgba(190,24,93,0.16) 40%, rgba(245,158,11,0.08) 68%, transparent 82%)',
          filter: 'blur(72px)',
        }}
      />

      {/* 1B. Temple Zari Gold & Marigold Aurora — upper-right */}
      <div
        className="absolute top-[8%] -right-44 w-[640px] h-[640px] md:w-[860px] md:h-[860px] rounded-full will-change-transform animate-premium-orb-2"
        style={{
          background:
            'radial-gradient(circle at 58% 45%, rgba(245,158,11,0.28) 0%, rgba(217,119,6,0.16) 44%, rgba(236,72,153,0.09) 70%, transparent 85%)',
          filter: 'blur(78px)',
        }}
      />

      {/* 1C. Crimson Sindoor & Rose Silk Aurora — lower-left */}
      <div
        className="absolute bottom-[6%] -left-36 w-[620px] h-[620px] md:w-[820px] md:h-[820px] rounded-full will-change-transform animate-premium-orb-3"
        style={{
          background:
            'radial-gradient(circle at 38% 54%, rgba(190,18,60,0.24) 0%, rgba(219,39,119,0.14) 44%, rgba(245,158,11,0.08) 70%, transparent 82%)',
          filter: 'blur(76px)',
        }}
      />

      {/* 1D. Imperial Amethyst Silk Cloud — mid-right */}
      <div
        className="absolute top-[42%] right-[6%] w-[520px] h-[520px] md:w-[700px] md:h-[700px] rounded-full will-change-transform animate-premium-orb-4"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(126,34,206,0.22) 0%, rgba(192,38,211,0.12) 48%, transparent 78%)',
          filter: 'blur(70px)',
        }}
      />

      {/* 1E. Warm Champagne Brocade Glow — lower-right */}
      <div
        className="absolute -bottom-24 right-[8%] w-[580px] h-[580px] md:w-[760px] md:h-[760px] rounded-full will-change-transform animate-premium-orb-2"
        style={{
          background:
            'radial-gradient(circle at 46% 42%, rgba(217,119,6,0.22) 0%, rgba(162,28,175,0.13) 48%, transparent 78%)',
          filter: 'blur(84px)',
          animationDelay: '-10s',
        }}
      />

      {/* 1F. Soft Bridal Rose Centre Radiance */}
      <div
        className="absolute top-[52%] left-[22%] w-[440px] h-[440px] md:w-[580px] md:h-[580px] rounded-full will-change-transform animate-premium-orb-1"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(236,72,153,0.20) 0%, rgba(245,158,11,0.10) 52%, transparent 80%)',
          filter: 'blur(68px)',
          animationDelay: '-14s',
        }}
      />

      {/* ══════════════════════════════════════════════════
          LAYER 2 — Continuously Gliding Kanchipuram Zari Weave Lattice
         ══════════════════════════════════════════════════ */}
      <div className="absolute -inset-[64px] will-change-transform animate-zari-lattice pointer-events-none">
        <svg
          className="w-full h-full"
          xmlns="http://www.w3.org/2000/svg"
          width="100%"
          height="100%"
          style={{ opacity: 0.11 }}
        >
          <defs>
            <pattern id="drs-kanchipuram-zari" width="64" height="64" patternUnits="userSpaceOnUse">
              {/* Fine woven warp & weft silk threads */}
              <path d="M0 16h64 M0 48h64" stroke="#b45309" strokeWidth="0.55" strokeDasharray="3 6" />
              <path d="M16 0v64 M48 0v64" stroke="#9d174d" strokeWidth="0.55" strokeDasharray="3 6" />
              {/* Temple korvai outer diamond */}
              <path d="M32 8 L56 32 L32 56 L8 32 Z" fill="none" stroke="#d97706" strokeWidth="0.85" />
              {/* Inner lotus diamond motif */}
              <path d="M32 18 L46 32 L32 46 L18 32 Z" fill="none" stroke="#a21caf" strokeWidth="0.7" />
              {/* Zari rudraksha dot accents */}
              <circle cx="32" cy="32" r="2" fill="#d97706" />
              <circle cx="0" cy="0" r="1.5" fill="#be185d" />
              <circle cx="64" cy="0" r="1.5" fill="#be185d" />
              <circle cx="0" cy="64" r="1.5" fill="#be185d" />
              <circle cx="64" cy="64" r="1.5" fill="#be185d" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#drs-kanchipuram-zari)" />
        </svg>
      </div>

      {/* ══════════════════════════════════════════════════
          LAYER 3 — Moving Draped Silk Ribbons (Kinetic Saree Pleats)
         ══════════════════════════════════════════════════ */}

      {/* 3A. Upper-mid Flowing Pallu Ribbon (Royal Magenta -> Zari Gold) */}
      <svg
        className="absolute top-[16%] left-0 w-[130vw] will-change-transform animate-saree-fold-1"
        viewBox="0 0 1440 260"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ height: '240px', opacity: 0.13 }}
      >
        <defs>
          <linearGradient id="saree-ribbon-1" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a21caf" stopOpacity="0" />
            <stop offset="25%" stopColor="#a21caf" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#f59e0b" stopOpacity="0.95" />
            <stop offset="80%" stopColor="#be185d" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#7e22ce" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,120 C240,20 480,220 760,110 C1020,10 1240,200 1440,95 L1440,175 C1210,255 1000,75 740,170 C470,270 230,85 0,180 Z"
          fill="url(#saree-ribbon-1)"
        />
      </svg>

      {/* 3B. Center-lower Silk Pleat Wave (Sindoor Crimson -> Champagne Gold) */}
      <svg
        className="absolute top-[48%] left-0 w-[135vw] will-change-transform animate-saree-fold-2"
        viewBox="0 0 1440 240"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ height: '220px', opacity: 0.11 }}
      >
        <defs>
          <linearGradient id="saree-ribbon-2" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d97706" stopOpacity="0" />
            <stop offset="30%" stopColor="#be123c" stopOpacity="0.85" />
            <stop offset="65%" stopColor="#fbbf24" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M0,90 C280,200 540,10 840,130 C1100,235 1280,45 1440,120 L1440,185 C1250,115 1080,270 810,180 C520,75 260,245 0,145 Z"
          fill="url(#saree-ribbon-2)"
        />
      </svg>

      {/* 3C. Bottom Anchor Royal Silk Pallu Border Wave */}
      <svg
        className="absolute -bottom-12 left-0 w-[125vw] will-change-transform animate-saree-fold-3"
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ height: '210px', opacity: 0.15 }}
      >
        <defs>
          <linearGradient id="saree-ribbon-bottom" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="35%" stopColor="#be185d" />
            <stop offset="70%" stopColor="#7e22ce" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
        </defs>
        <path
          d="M0,115 C220,185 450,35 760,125 C1060,210 1260,55 1440,135 L1440,220 L0,220 Z"
          fill="url(#saree-ribbon-bottom)"
        />
      </svg>

      {/* ══════════════════════════════════════════════════
          LAYER 4 — Sweeping Diagonal Zari Brocade Sheen Rays
         ══════════════════════════════════════════════════ */}
      <div
        className="absolute top-0 left-0 w-[90px] h-[150vh] will-change-transform animate-saree-ray-1"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(251,191,36,0.22) 35%, rgba(217,70,239,0.18) 65%, transparent 100%)',
          filter: 'blur(18px)',
        }}
      />
      <div
        className="absolute top-0 left-0 w-[70px] h-[145vh] will-change-transform animate-saree-ray-2"
        style={{
          background:
            'linear-gradient(90deg, transparent 0%, rgba(244,63,94,0.18) 40%, rgba(245,158,11,0.20) 70%, transparent 100%)',
          filter: 'blur(16px)',
        }}
      />

      {/* Sweeping Golden Temple Border Sheen Bar */}
      <div className="absolute top-[28%] left-0 right-0 h-[1px] overflow-hidden opacity-45">
        <div
          className="w-1/2 h-full will-change-transform animate-temple-shimmer"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, rgba(245,158,11,0.85) 50%, transparent 100%)',
          }}
        />
      </div>

      {/* ══════════════════════════════════════════════════
          LAYER 5 — Floating 24K Zari Dust Motes & Twinkling Stars
         ══════════════════════════════════════════════════ */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Golden Zari Spheres */}
        <div
          className="absolute top-[9%] left-[7%] w-4 h-4 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #fde68a, #f59e0b)',
            boxShadow: '0 0 18px rgba(245,158,11,0.75), 0 0 36px rgba(245,158,11,0.35)',
          }}
        />
        <div
          className="absolute top-[15%] left-[44%] w-3 h-3 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #f0abfc, #c026d3)',
            boxShadow: '0 0 16px rgba(217,70,239,0.7), 0 0 30px rgba(192,38,211,0.3)',
          }}
        />
        <div
          className="absolute top-[22%] right-[16%] w-3 h-3 rounded-full will-change-transform animate-mote-2"
          style={{
            background: 'radial-gradient(circle, #fda4af, #e11d48)',
            boxShadow: '0 0 14px rgba(225,29,72,0.65)',
            animationDelay: '-4s',
          }}
        />
        <div
          className="absolute top-[38%] left-[11%] w-2.5 h-2.5 rounded-full will-change-transform animate-mote-4"
          style={{
            background: 'radial-gradient(circle, #fef08a, #eab308)',
            boxShadow: '0 0 12px rgba(234,179,8,0.7)',
          }}
        />
        <div
          className="absolute top-[47%] left-[53%] w-3.5 h-3.5 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #ddd6fe, #8b5cf6)',
            boxShadow: '0 0 18px rgba(139,92,246,0.65)',
            animationDelay: '-9s',
          }}
        />
        <div
          className="absolute top-[34%] right-[11%] w-4 h-4 rounded-full will-change-transform animate-mote-2"
          style={{
            background: 'radial-gradient(circle, #fde68a, #d97706)',
            boxShadow: '0 0 20px rgba(217,119,6,0.72), 0 0 38px rgba(245,158,11,0.3)',
          }}
        />
        <div
          className="absolute top-[60%] right-[25%] w-2.5 h-2.5 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #f9a8d4, #ec4899)',
            boxShadow: '0 0 14px rgba(236,72,153,0.65)',
            animationDelay: '-7s',
          }}
        />
        <div
          className="absolute top-[74%] left-[21%] w-3 h-3 rounded-full will-change-transform animate-mote-4"
          style={{
            background: 'radial-gradient(circle, #fde68a, #f59e0b)',
            boxShadow: '0 0 16px rgba(245,158,11,0.7)',
            animationDelay: '-3s',
          }}
        />
        <div
          className="absolute top-[86%] left-[9%] w-3.5 h-3.5 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #f5d0fe, #a21caf)',
            boxShadow: '0 0 16px rgba(162,28,175,0.65)',
            animationDelay: '-8s',
          }}
        />
        <div
          className="absolute top-[89%] right-[15%] w-3 h-3 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #fbcfe8, #db2777)',
            boxShadow: '0 0 14px rgba(219,39,119,0.65)',
            animationDelay: '-6s',
          }}
        />

        {/* Twinkling 4-Point Zari Stars */}
        <div
          className="absolute top-[19%] left-[24%] w-4 h-4 will-change-transform animate-zari-star"
          style={{
            background: 'linear-gradient(135deg, #fef08a, #d97706)',
            clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
          }}
        />
        <div
          className="absolute top-[42%] right-[18%] w-5 h-5 will-change-transform animate-zari-star"
          style={{
            background: 'linear-gradient(135deg, #f5d0fe, #c026d3)',
            clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
            animationDelay: '-2.5s',
          }}
        />
        <div
          className="absolute top-[68%] left-[38%] w-4 h-4 will-change-transform animate-zari-star"
          style={{
            background: 'linear-gradient(135deg, #fde68a, #f59e0b)',
            clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
            animationDelay: '-4.8s',
          }}
        />
        <div
          className="absolute top-[78%] right-[32%] w-3.5 h-3.5 will-change-transform animate-zari-star"
          style={{
            background: 'linear-gradient(135deg, #fecdd3, #e11d48)',
            clipPath: 'polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)',
            animationDelay: '-1.4s',
          }}
        />
      </div>

      {/* ══════════════════════════════════════════════════
          LAYER 6 — Top Conic Temple Halo Crown
         ══════════════════════════════════════════════════ */}
      <div
        className="absolute -top-[62%] left-1/2 -translate-x-1/2 w-[140vw] aspect-square rounded-full will-change-transform animate-premium-halo"
        style={{
          background:
            'conic-gradient(from 200deg at 50% 50%, transparent 0deg, rgba(162,28,175,0.12) 60deg, rgba(245,158,11,0.12) 120deg, rgba(190,24,93,0.11) 180deg, transparent 240deg)',
          filter: 'blur(42px)',
        }}
      />
    </div>
  )
}

export const AnimatedBackground = memo(AnimatedBackgroundComponent)
