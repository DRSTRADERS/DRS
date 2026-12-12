import crypto from 'crypto'

/**
 * Centralized Secret Provider
 * Prevents hardcoding fallback secrets across individual files.
 */
export function getAuthSecret(): string {
  const secret = (process.env.NEXTAUTH_SECRET || '').trim()
  if (secret.length >= 16) {
    return secret
  }

  const isProductionRuntime =
    process.env.VERCEL_ENV === 'production' &&
    process.env.NEXT_PHASE !== 'phase-production-build'

  if (isProductionRuntime) {
    throw new Error('[SECURITY ERROR] NEXTAUTH_SECRET must be configured (>= 16 chars) in production!')
  }

  if (process.env.NODE_ENV === 'production') {
    console.warn('[SECURITY WARNING] NEXTAUTH_SECRET is missing or < 16 chars during non-runtime build phase.')
  }

  return crypto
    .createHash('sha256')
    .update(process.env.DATABASE_URL || process.env.ADMIN_PASSWORD || 'drs-traders-local-dev-secret')
    .digest('hex')
}
