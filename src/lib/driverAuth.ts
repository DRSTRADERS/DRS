import crypto from 'crypto'
import { getAuthSecret } from './authSecret'

const DRIVER_TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000 // 30 days

export function getDriverToken(orderId: string): string {
  const secret = `${getAuthSecret()}:driver-portal`
  const exp = Date.now() + DRIVER_TOKEN_TTL_MS
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`driver-access-v2-${orderId}-${exp}`)
    .digest('hex')
    .slice(0, 32)
  return `v2.${exp}.${sig}`
}

export function verifyDriverToken(orderId: string, token?: string | null): boolean {
  if (!token || typeof token !== 'string') return false
  const secret = `${getAuthSecret()}:driver-portal`

  // Expiring v2 token: v2.<exp>.<sig>
  if (token.startsWith('v2.')) {
    const parts = token.split('.')
    if (parts.length !== 3) return false
    const exp = Number(parts[1])
    if (!Number.isFinite(exp) || Date.now() > exp) return false
    const expected = crypto
      .createHmac('sha256', secret)
      .update(`driver-access-v2-${orderId}-${parts[1]}`)
      .digest('hex')
      .slice(0, 32)
    const tokenBuf = Buffer.from(parts[2])
    const expectedBuf = Buffer.from(expected)
    if (tokenBuf.length !== expectedBuf.length) return false
    return crypto.timingSafeEqual(tokenBuf, expectedBuf)
  }

  // Legacy HMAC check for existing printed labels in transit
  const legacyExpected = crypto
    .createHmac('sha256', secret)
    .update(`driver-access-${orderId}`)
    .digest('hex')
    .slice(0, 32)

  const tokenBuf = Buffer.from(token)
  const expectedBuf = Buffer.from(legacyExpected)
  if (tokenBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(tokenBuf, expectedBuf)
}
