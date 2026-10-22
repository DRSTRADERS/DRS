'use client'

import { memo } from 'react'

/**
 * AnimatedBackground — DRS TRADERS Authentic Dual-Brand Ambient Background
 *
 * Visual Motifs:
 * 1. Salem Handloom Textiles: Floating golden silk zari threads, warm royal amber & wine glowing orbs.
 * 2. Tamil Nadu Coconut Agriculture: Floating emerald & golden nature motes, organic palm/coir weave lattice.
 *
 * Performance:
 * - 100% GPU compositor-accelerated: Uses translate3d and opacity only (will-change: transform).
 * - Zero Layout Shift (CLS = 0) with fixed inset-0 positioning and -z-10.
 * - Non-intrusive (pointer-events-none, delicate opacity between 0.03 and 0.08).
 * - Full accessibility support: animations disabled when prefers-reduced-motion is active.
 */
function AnimatedBackgroundComponent() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none -z-10 overflow-hidden select-none bg-[#FAF9F6]"
    >
      {/* ─── Layer 1: Ambient Luminous Brand Atmosphere Mesh ─── */}
      {/* 1A. Salem Handloom Silk (Royal Fuchsia & Wine Aura) */}
      <div
        className="absolute -top-32 -left-32 w-[520px] h-[520px] sm:w-[680px] sm:h-[680px] rounded-full opacity-[0.06] blur-[100px] animate-aura-wine will-change-transform"
        style={{
          background: 'radial-gradient(circle, #c026d3 0%, #701a75 55%, transparent 75%)',
        }}
      />

      {/* 1B. Natural Coconut Agriculture (Lush Emerald & Forest Glow) */}
      <div
        className="absolute top-1/4 -right-36 w-[480px] h-[480px] sm:w-[640px] sm:h-[640px] rounded-full opacity-[0.055] blur-[110px] animate-aura-emerald will-change-transform"
        style={{
          background: 'radial-gradient(circle, #10b981 0%, #065f46 60%, transparent 80%)',
        }}
      />

      {/* 1C. Salem Traditional Golden Zari (Pure Gold Radiance) */}
      <div
        className="absolute bottom-1/4 -left-28 w-[500px] h-[500px] sm:w-[600px] sm:h-[600px] rounded-full opacity-[0.06] blur-[100px] animate-aura-gold will-change-transform"
        style={{
          background: 'radial-gradient(circle, #fbbf24 0%, #d97706 50%, transparent 75%)',
        }}
      />

      {/* 1D. Lower Agricultural Earth & Palm Ambient Glow */}
      <div
        className="absolute -bottom-32 right-1/4 w-[550px] h-[550px] sm:w-[720px] sm:h-[720px] rounded-full opacity-[0.045] blur-[120px] animate-aura-wine will-change-transform"
        style={{
          background: 'radial-gradient(circle, #059669 0%, #022c22 65%, transparent 80%)',
          animationDelay: '-8s',
        }}
      />

      {/* ─── Layer 2: Ultra-Lightweight SVG Handloom & Coir Weave Pattern ─── */}
      <svg
        className="absolute inset-0 w-full h-full opacity-[0.022] mix-blend-multiply pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          {/* Warp and Weft Zari Thread Pattern */}
          <pattern
            id="drs-zari-weave"
            width="60"
            height="60"
            patternUnits="userSpaceOnUse"
          >
            {/* Fine horizontal warp lines (representing Salem handloom) */}
            <path
              d="M0 15h60 M0 30h60 M0 45h60 M0 60h60"
              stroke="#b45309"
              strokeWidth="0.75"
              strokeDasharray="2 4"
            />
            {/* Fine vertical weft lines */}
            <path
              d="M15 0v60 M30 0v60 M45 0v60 M60 0v60"
              stroke="#701a75"
              strokeWidth="0.75"
              strokeDasharray="2 4"
            />
            {/* Subtle diamond zari interlace accent */}
            <path
              d="M30 20 L40 30 L30 40 L20 30 Z"
              fill="none"
              stroke="#d97706"
              strokeWidth="0.6"
              opacity="0.8"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#drs-zari-weave)" />
      </svg>

      {/* ─── Layer 3: Floating Golden Zari & Emerald Botanical Nature Motes ─── */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Mote 1: Golden Silk Zari Shimmer (Top-Left) */}
        <div
          className="absolute top-[12%] left-[8%] w-3 h-3 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-200 opacity-60 shadow-[0_0_12px_rgba(245,158,11,0.6)] animate-mote-1 will-change-transform"
        />

        {/* Mote 2: Emerald Palm Sprout Mote (Top-Right) */}
        <div
          className="absolute top-[18%] right-[14%] w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-emerald-500 to-green-300 opacity-55 shadow-[0_0_10px_rgba(16,185,129,0.5)] animate-mote-2 will-change-transform"
        />

        {/* Mote 3: Rose Zari Filament Mote (Mid-Left) */}
        <div
          className="absolute top-[42%] left-[16%] w-2 h-2 rounded-full bg-gradient-to-tr from-fuchsia-400 to-pink-300 opacity-45 shadow-[0_0_8px_rgba(217,70,239,0.5)] animate-mote-3 will-change-transform"
        />

        {/* Mote 4: Golden Cocopeat Coir Fiber Glow (Center) */}
        <div
          className="absolute top-[55%] right-[22%] w-3 h-3 rounded-full bg-gradient-to-tr from-amber-300 to-amber-500 opacity-60 shadow-[0_0_12px_rgba(245,158,11,0.65)] animate-mote-4 will-change-transform"
        />

        {/* Mote 5: Emerald Agriculture Dewdrop (Mid-Right) */}
        <div
          className="absolute top-[68%] left-[28%] w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-teal-400 to-emerald-300 opacity-50 shadow-[0_0_10px_rgba(20,184,166,0.5)] animate-mote-1 will-change-transform"
          style={{ animationDelay: '-6s' }}
        />

        {/* Mote 6: Rich Golden Zari Speckle (Bottom-Left) */}
        <div
          className="absolute top-[82%] left-[10%] w-3 h-3 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-100 opacity-55 shadow-[0_0_14px_rgba(251,191,36,0.7)] animate-mote-2 will-change-transform"
          style={{ animationDelay: '-11s' }}
        />

        {/* Mote 7: Organic Coconut Sprout Spark (Bottom-Right) */}
        <div
          className="absolute top-[88%] right-[12%] w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-emerald-400 to-lime-300 opacity-50 shadow-[0_0_10px_rgba(52,211,153,0.55)] animate-mote-3 will-change-transform"
          style={{ animationDelay: '-4s' }}
        />

        {/* Mote 8: Royal Magenta Textile Mote (Center-Top) */}
        <div
          className="absolute top-[28%] left-[48%] w-2 h-2 rounded-full bg-gradient-to-tr from-purple-400 to-fuchsia-300 opacity-40 shadow-[0_0_8px_rgba(192,38,211,0.45)] animate-mote-4 will-change-transform"
          style={{ animationDelay: '-9s' }}
        />
      </div>

      {/* ─── Layer 4: Delicate Golden Zari Wave Filaments (Salem Silk Silhouette) ─── */}
      <svg
        className="absolute -bottom-24 left-0 right-0 w-full h-80 opacity-[0.035] pointer-events-none animate-zari-drift will-change-transform"
        viewBox="0 0 1440 320"
        fill="none"
        preserveAspectRatio="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M0,160 C320,300 480,40 800,180 C1120,320 1280,100 1440,200 L1440,320 L0,320 Z"
          fill="url(#zari-wave-grad)"
        />
        <defs>
          <linearGradient id="zari-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#c026d3" />
            <stop offset="100%" stopColor="#10b981" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  )
}

export const AnimatedBackground = memo(AnimatedBackgroundComponent)
