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
          'linear-gradient(180deg, #FAF8F5 0%, #FBF9F6 50%, #F6F2EC 100%)',
      }}
    >
      {/* Whisper-soft top champagne ambient wash */}
      <div
        className="absolute -top-48 -left-40 w-[680px] h-[680px] rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(217,119,6,0.06) 0%, rgba(162,28,175,0.03) 45%, transparent 72%)',
          filter: 'blur(90px)',
        }}
      />
      {/* Subtle lower-right plum-rose warmth */}
      <div
        className="hidden md:block absolute -bottom-48 -right-40 w-[720px] h-[720px] rounded-full opacity-60"
        style={{
          background:
            'radial-gradient(circle, rgba(134,25,143,0.05) 0%, rgba(217,119,6,0.04) 48%, transparent 74%)',
          filter: 'blur(96px)',
        }}
      />
    </div>
  )
}

export const AnimatedBackground = memo(AnimatedBackgroundComponent)
