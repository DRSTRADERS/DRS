'use client'

import { memo } from 'react'

/**
 * AnimatedBackground — DRS TRADERS Premium Dual-Brand Ambient Background v2
 *
 * Visual Motifs:
 * 1. Salem Handloom Silk Heritage: Aurora-grade fuchsia/gold orbs, floating zari motes,
 *    silk diagonal shimmer beams, diamond weave SVG lattice.
 * 2. Tamil Nadu Coconut Agriculture: Lush emerald aurora nebulae, coir fiber shimmer,
 *    floating organic botanical motes, flowing wave silhouette.
 *
 * Premium enhancements over v1:
 * - Larger, richer aurora orbs with layered multi-stop radial gradients
 * - Cross-diagonal shimmer beam accents (premium brand "light ray" effect)
 * - 12 floating motes (vs 8) with staggered glow & size variation
 * - Conic gradient ring halo around brand center
 * - More visible but still tasteful opacity (up to 0.10 max)
 * - Denser SVG weave pattern with micro-diamond accents
 *
 * Performance (unchanged):
 * - 100% GPU compositor-accelerated: translate3d & opacity only (will-change: transform).
 * - CLS = 0 via fixed inset-0, -z-10, pointer-events-none.
 * - prefers-reduced-motion: all animations disabled.
 */
function AnimatedBackgroundComponent() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none"
      style={{ background: 'linear-gradient(155deg, #FCEEFF 0%, #FFF9F0 34%, #E8FDF1 68%, #F8EFFF 100%)' }}
    >
      {/* ══════════════════════════════════════════════════
          LAYER 1 — Deep Aurora Nebulae (Royal Silk & Botanical v3)
         ══════════════════════════════════════════════════ */}

      {/* 1A. Primary Brand Royal Fuchsia & Ruby Silk Aurora — top-left hero anchor */}
      <div
        className="absolute -top-44 -left-44 w-[720px] h-[720px] md:w-[960px] md:h-[960px] rounded-full will-change-transform animate-premium-orb-1"
        style={{
          background: 'radial-gradient(circle at 40% 40%, rgba(192,38,211,0.30) 0%, rgba(147,51,234,0.18) 38%, rgba(236,72,153,0.10) 64%, transparent 82%)',
          filter: 'blur(72px)',
        }}
      />

      {/* 1B. Emerald Coconut Aurora — right mid (botanical vitality) */}
      <div
        className="absolute top-[12%] -right-44 w-[640px] h-[640px] md:w-[860px] md:h-[860px] rounded-full will-change-transform animate-premium-orb-2"
        style={{
          background: 'radial-gradient(circle at 60% 45%, rgba(16,185,129,0.28) 0%, rgba(5,150,105,0.16) 42%, rgba(20,184,166,0.08) 68%, transparent 85%)',
          filter: 'blur(80px)',
        }}
      />

      {/* 1C. Imperial Temple Gold Zari Aurora — bottom-left warm anchor */}
      <div
        className="absolute bottom-[6%] -left-36 w-[620px] h-[620px] md:w-[800px] md:h-[800px] rounded-full will-change-transform animate-premium-orb-3"
        style={{
          background: 'radial-gradient(circle at 35% 55%, rgba(245,158,11,0.26) 0%, rgba(217,119,6,0.15) 42%, rgba(251,191,36,0.08) 68%, transparent 82%)',
          filter: 'blur(78px)',
        }}
      />

      {/* 1D. Deep Amethyst Silk Glow — center right */}
      <div
        className="absolute top-[38%] right-[4%] w-[480px] h-[480px] md:w-[660px] md:h-[660px] rounded-full will-change-transform animate-premium-orb-4"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(139,92,246,0.22) 0%, rgba(109,40,217,0.12) 48%, transparent 78%)',
          filter: 'blur(70px)',
        }}
      />

      {/* 1E. Forest Jade Lower Palm Glow — bottom right */}
      <div
        className="absolute -bottom-24 right-[8%] w-[560px] h-[560px] md:w-[740px] md:h-[740px] rounded-full will-change-transform animate-premium-orb-2"
        style={{
          background: 'radial-gradient(circle at 45% 40%, rgba(16,185,129,0.22) 0%, rgba(21,128,61,0.13) 48%, transparent 78%)',
          filter: 'blur(85px)',
          animationDelay: '-10s',
        }}
      />

      {/* 1F. Rose-Crimson Silk Centre Accent — mid-page warmth */}
      <div
        className="absolute top-[52%] left-[18%] w-[420px] h-[420px] md:w-[560px] md:h-[560px] rounded-full will-change-transform animate-premium-orb-1"
        style={{
          background: 'radial-gradient(circle at 50% 50%, rgba(236,72,153,0.19) 0%, rgba(245,158,11,0.10) 52%, transparent 80%)',
          filter: 'blur(68px)',
          animationDelay: '-14s',
        }}
      />

      {/* ══════════════════════════════════════════════════
          LAYER 2 — Diagonal Shimmer Light Beams (Silk Zari Rays)
         ══════════════════════════════════════════════════ */}

      {/* 2A. Primary top-left to bottom-right silk ray */}
      <div
        className="absolute -top-20 -left-20 w-[4px] h-[130vh] will-change-transform animate-premium-beam-1"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(245,158,11,0.32) 30%, rgba(192,38,211,0.26) 60%, transparent 100%)',
          transform: 'rotate(28deg)',
          transformOrigin: 'top left',
          filter: 'blur(1.5px)',
        }}
      />

      {/* 2B. Secondary right-to-left silk ray */}
      <div
        className="absolute -top-10 right-[24%] w-[3px] h-[120vh] will-change-transform animate-premium-beam-2"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(16,185,129,0.28) 35%, rgba(245,158,11,0.22) 65%, transparent 100%)',
          transform: 'rotate(-22deg)',
          transformOrigin: 'top right',
          filter: 'blur(1px)',
        }}
      />

      {/* 2C. Tertiary center-right fuchsia ray */}
      <div
        className="absolute top-[20%] left-[55%] w-[2px] h-[95vh] will-change-transform animate-premium-beam-1"
        style={{
          background: 'linear-gradient(180deg, transparent 0%, rgba(217,70,239,0.25) 40%, rgba(139,92,246,0.18) 70%, transparent 100%)',
          transform: 'rotate(15deg)',
          transformOrigin: 'top center',
          filter: 'blur(0.8px)',
          animationDelay: '-7s',
        }}
      />

      {/* ══════════════════════════════════════════════════
          LAYER 3 — Royal Kanchipuram Zari Weave Lattice
         ══════════════════════════════════════════════════ */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
        style={{ opacity: 0.065 }}
      >
        <defs>
          {/* Premium Dual Weave — horizontal zari warp + vertical coir weft + diamond interlace */}
          <pattern id="drs-premium-weave" width="48" height="48" patternUnits="userSpaceOnUse">
            {/* Horizontal warp (silk warm gold) */}
            <path d="M0 12h48 M0 24h48 M0 36h48" stroke="#b45309" strokeWidth="0.6" strokeDasharray="3 5" />
            {/* Vertical weft (fuchsia) */}
            <path d="M12 0v48 M24 0v48 M36 0v48" stroke="#9d174d" strokeWidth="0.6" strokeDasharray="3 5" />
            {/* Diamond zari accent — outer */}
            <path d="M24 10 L38 24 L24 38 L10 24 Z" fill="none" stroke="#d97706" strokeWidth="0.7" />
            {/* Diamond zari accent — inner mini */}
            <path d="M24 17 L31 24 L24 31 L17 24 Z" fill="none" stroke="#c026d3" strokeWidth="0.5" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#drs-premium-weave)" />
      </svg>

      {/* ══════════════════════════════════════════════════
          LAYER 4 — 12 Floating Motes (Silk & Botanical)
         ══════════════════════════════════════════════════ */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">

        {/* ── Silk Zari Motes (Gold/Fuchsia) ── */}

        {/* M1: Large Golden Zari — top-left */}
        <div
          className="absolute top-[8%] left-[6%] w-4 h-4 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #fbbf24, #f59e0b)',
            boxShadow: '0 0 18px rgba(245,158,11,0.7), 0 0 35px rgba(245,158,11,0.3)',
            opacity: 0.65,
          }}
        />

        {/* M2: Medium Fuchsia Silk — top-center */}
        <div
          className="absolute top-[14%] left-[42%] w-3 h-3 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #e879f9, #c026d3)',
            boxShadow: '0 0 14px rgba(232,121,249,0.65), 0 0 28px rgba(192,38,211,0.3)',
            opacity: 0.60,
          }}
        />

        {/* M3: Small Rose Zari — upper-right */}
        <div
          className="absolute top-[20%] right-[18%] w-2.5 h-2.5 rounded-full will-change-transform animate-mote-2"
          style={{
            background: 'radial-gradient(circle, #f9a8d4, #ec4899)',
            boxShadow: '0 0 12px rgba(236,72,153,0.60)',
            opacity: 0.55,
            animationDelay: '-5s',
          }}
        />

        {/* M4: Golden Speckle — mid-left */}
        <div
          className="absolute top-[38%] left-[12%] w-2 h-2 rounded-full will-change-transform animate-mote-4"
          style={{
            background: 'radial-gradient(circle, #fde68a, #fbbf24)',
            boxShadow: '0 0 10px rgba(251,191,36,0.65)',
            opacity: 0.60,
          }}
        />

        {/* M5: Violet Silk Gem — center */}
        <div
          className="absolute top-[46%] left-[52%] w-3.5 h-3.5 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #c4b5fd, #8b5cf6)',
            boxShadow: '0 0 16px rgba(139,92,246,0.6), 0 0 30px rgba(139,92,246,0.25)',
            opacity: 0.55,
            animationDelay: '-11s',
          }}
        />

        {/* ── Botanical Coconut Motes (Emerald/Teal) ── */}

        {/* M6: Large Emerald Palm Mote — mid-right */}
        <div
          className="absolute top-[30%] right-[10%] w-4 h-4 rounded-full will-change-transform animate-mote-2"
          style={{
            background: 'radial-gradient(circle, #6ee7b7, #10b981)',
            boxShadow: '0 0 18px rgba(16,185,129,0.65), 0 0 35px rgba(16,185,129,0.25)',
            opacity: 0.60,
          }}
        />

        {/* M7: Teal Dewdrop — mid-center-right */}
        <div
          className="absolute top-[58%] right-[24%] w-2.5 h-2.5 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #99f6e4, #14b8a6)',
            boxShadow: '0 0 12px rgba(20,184,166,0.60)',
            opacity: 0.55,
            animationDelay: '-8s',
          }}
        />

        {/* M8: Lime Green Coir Spark — lower-left */}
        <div
          className="absolute top-[70%] left-[22%] w-3 h-3 rounded-full will-change-transform animate-mote-4"
          style={{
            background: 'radial-gradient(circle, #d9f99d, #84cc16)',
            boxShadow: '0 0 14px rgba(132,204,22,0.60)',
            opacity: 0.55,
            animationDelay: '-3s',
          }}
        />

        {/* M9: Deep Emerald Forest — lower-center */}
        <div
          className="absolute top-[78%] left-[48%] w-2 h-2 rounded-full will-change-transform animate-mote-2"
          style={{
            background: 'radial-gradient(circle, #6ee7b7, #059669)',
            boxShadow: '0 0 10px rgba(5,150,105,0.60)',
            opacity: 0.50,
            animationDelay: '-15s',
          }}
        />

        {/* M10: Golden Earth Coir Glow — bottom-left */}
        <div
          className="absolute top-[86%] left-[8%] w-3.5 h-3.5 rounded-full will-change-transform animate-mote-1"
          style={{
            background: 'radial-gradient(circle, #fde68a, #d97706)',
            boxShadow: '0 0 16px rgba(217,119,6,0.65), 0 0 28px rgba(217,119,6,0.28)',
            opacity: 0.60,
            animationDelay: '-9s',
          }}
        />

        {/* M11: Rose Fuchsia Bottom — bottom-right */}
        <div
          className="absolute top-[90%] right-[14%] w-2.5 h-2.5 rounded-full will-change-transform animate-mote-3"
          style={{
            background: 'radial-gradient(circle, #fbcfe8, #db2777)',
            boxShadow: '0 0 12px rgba(219,39,119,0.60)',
            opacity: 0.55,
            animationDelay: '-6s',
          }}
        />

        {/* M12: Emerald Micro-Spark — upper-far-left */}
        <div
          className="absolute top-[5%] left-[28%] w-2 h-2 rounded-full will-change-transform animate-mote-4"
          style={{
            background: 'radial-gradient(circle, #a7f3d0, #34d399)',
            boxShadow: '0 0 10px rgba(52,211,153,0.55)',
            opacity: 0.50,
            animationDelay: '-13s',
          }}
        />
      </div>

      {/* ══════════════════════════════════════════════════
          LAYER 5 — Dual Flowing Wave Silhouettes (Brand Colours)
         ══════════════════════════════════════════════════ */}

      {/* 5A. Primary silk wave — bottom anchor */}
      <svg
        className="absolute -bottom-16 left-0 right-0 w-full will-change-transform animate-premium-wave-1"
        viewBox="0 0 1440 220"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ height: '220px', opacity: 0.12 }}
      >
        <defs>
          <linearGradient id="wave-grad-primary" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="33%" stopColor="#c026d3" />
            <stop offset="67%" stopColor="#8b5cf6" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
        <path
          d="M0,120 C200,180 400,40 720,130 C1040,220 1240,60 1440,140 L1440,220 L0,220 Z"
          fill="url(#wave-grad-primary)"
        />
      </svg>

      {/* 5B. Secondary offset wave — slightly above primary */}
      <svg
        className="absolute -bottom-8 left-0 right-0 w-full will-change-transform animate-premium-wave-2"
        viewBox="0 0 1440 160"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
        style={{ height: '160px', opacity: 0.085 }}
      >
        <defs>
          <linearGradient id="wave-grad-secondary" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#10b981" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#c026d3" />
          </linearGradient>
        </defs>
        <path
          d="M0,80 C360,160 580,20 900,100 C1220,180 1320,50 1440,90 L1440,160 L0,160 Z"
          fill="url(#wave-grad-secondary)"
        />
      </svg>

      {/* ══════════════════════════════════════════════════
          LAYER 6 — Top Conic Gradient Halo Arc (Ultra-Premium Accent)
         ══════════════════════════════════════════════════ */}
      <div
        className="absolute -top-[60%] left-1/2 -translate-x-1/2 w-[140vw] aspect-square rounded-full will-change-transform animate-premium-halo"
        style={{
          background: 'conic-gradient(from 200deg at 50% 50%, transparent 0deg, rgba(192,38,211,0.12) 60deg, rgba(245,158,11,0.10) 120deg, rgba(16,185,129,0.12) 180deg, transparent 240deg)',
          filter: 'blur(40px)',
        }}
      />
    </div>
  )
}

export const AnimatedBackground = memo(AnimatedBackgroundComponent)
