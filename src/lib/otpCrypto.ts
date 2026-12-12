import crypto from 'crypto'
import { getAuthSecret } from './authSecret'

function getOtpSealKey(): Buffer {
  return crypto
    .createHash('sha256')
    .update(`drs-otp-seal-key:${getAuthSecret()}`)
    .digest()
}

export function hashOtpWithSalt(otp: string, salt: string): string {
  return crypto
    .createHmac('sha256', getAuthSecret())
    .update(`otp:${salt}:${otp.trim()}`)
    .digest('hex')
}

export function verifyOtpHash(otp: string, salt: string, expectedHex: string): boolean {
  const actual = hashOtpWithSalt(otp, salt)
  const actualBuf = Buffer.from(actual)
  const expectedBuf = Buffer.from(expectedHex)
  if (actualBuf.length !== expectedBuf.length) return false
  return crypto.timingSafeEqual(actualBuf, expectedBuf)
}

export function sealOtpToken(payload: object): string {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', getOtpSealKey(), iv)
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(payload), 'utf8'), cipher.final()])
  const tag = cipher.getAuthTag()
  return `${iv.toString('base64url')}.${tag.toString('base64url')}.${encrypted.toString('base64url')}`
}

export function unsealOtpToken<T>(token: string): T | null {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const iv = Buffer.from(parts[0], 'base64url')
    const tag = Buffer.from(parts[1], 'base64url')
    const data = Buffer.from(parts[2], 'base64url')
    if (iv.length !== 12 || tag.length !== 16) return null
    const decipher = crypto.createDecipheriv('aes-256-gcm', getOtpSealKey(), iv)
    decipher.setAuthTag(tag)
    const decrypted = Buffer.concat([decipher.update(data), decipher.final()]).toString('utf8')
    return JSON.parse(decrypted) as T
  } catch {
    return null
  }
}
