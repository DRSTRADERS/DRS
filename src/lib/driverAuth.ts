import crypto from 'crypto'
import { getAuthSecret } from './authSecret'

export function getDriverToken(orderId: string): string {
  const secret = `${getAuthSecret()}:driver-portal`
  return crypto.createHmac('sha256', secret).update(`driver-access-${orderId}`).digest('hex').slice(0, 32)
}

export function verifyDriverToken(orderId: string, token?: string | null): boolean {
  if (!token || typeof token !== 'string') return false
  const expected = getDriverToken(orderId)

  const tokenBuf = Buffer.from(token)
  const expectedBuf = Buffer.from(expected)

  if (tokenBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(tokenBuf, expectedBuf)
}
