import crypto from 'crypto'

export function getDriverToken(orderId: string): string {
  const secret = process.env.NEXTAUTH_SECRET || 'drs-driver-portal-salt'
  return crypto.createHmac('sha256', secret).update(`driver-access-${orderId}`).digest('hex').slice(0, 16)
}

export function verifyDriverToken(orderId: string, token?: string | null): boolean {
  if (!token || typeof token !== 'string') return false
  const expected = getDriverToken(orderId)
  
  const tokenBuf = Buffer.from(token)
  const expectedBuf = Buffer.from(expected)
  
  if (tokenBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(tokenBuf, expectedBuf)
}
