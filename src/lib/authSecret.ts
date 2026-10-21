/**
 * Centralized Secret Provider
 * Prevents hardcoding fallback secrets across individual files.
 */

export function getAuthSecret(): string {
  const secret = process.env.NEXTAUTH_SECRET
  if (secret && secret.length >= 16) {
    return secret
  }

  if (process.env.NODE_ENV === 'production') {
    console.error('[SECURITY WARNING] NEXTAUTH_SECRET is not configured or too short!')
  }

  return secret || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'
}
