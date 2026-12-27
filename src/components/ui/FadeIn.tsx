'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ReactNode } from 'react'

interface FadeInProps {
  children: ReactNode
  delay?: number
  direction?: 'up' | 'down' | 'left' | 'right' | 'none'
  className?: string
  duration?: number
}

export default function FadeIn({
  children,
  delay = 0,
  direction = 'up',
  className = '',
  duration = 0.55,
}: FadeInProps) {
  const prefersReduced = useReducedMotion()

  const directions = {
    up: { y: 14, x: 0 },
    down: { y: -14, x: 0 },
    left: { x: 14, y: 0 },
    right: { x: -14, y: 0 },
    none: { x: 0, y: 0 },
  }

  if (prefersReduced) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{
        opacity: 0.9,
        ...directions[direction],
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
      }}
      viewport={{ once: true, amount: 'some' }}
      transition={{
        duration: Math.min(duration, 0.4),
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
