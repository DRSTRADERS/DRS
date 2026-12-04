import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getAuthSecret } from '@/lib/authSecret'

const authSecret = getAuthSecret()

const failedOtpAttemptsMap = new Map<string, { count: number; updatedAt: number }>()

function getFailedCount(key: string): number {
  const rec = failedOtpAttemptsMap.get(key)
  if (!rec) return 0
  if (Date.now() - rec.updatedAt > 15 * 60 * 1000) {
    failedOtpAttemptsMap.delete(key)
    return 0
  }
  return rec.count
}

function recordFailedAttempt(key: string): void {
  if (failedOtpAttemptsMap.size > 500) {
    const now = Date.now()
    Array.from(failedOtpAttemptsMap.entries()).forEach(([k, v]) => {
      if (now - v.updatedAt > 15 * 60 * 1000) failedOtpAttemptsMap.delete(k)
    })
  }
  const current = getFailedCount(key)
  failedOtpAttemptsMap.set(key, { count: current + 1, updatedAt: Date.now() })
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}))
    const { resetToken, otp, newPassword } = body

    if (!resetToken || !otp || !newPassword || typeof resetToken !== 'string' || typeof otp !== 'string' || typeof newPassword !== 'string') {
      return NextResponse.json({ error: 'Reset token, OTP code, and new password are required' }, { status: 400 })
    }

    const cleanOtp = otp.trim()
    if (!/^\d{6}$/.test(cleanOtp)) {
      return NextResponse.json({ error: 'Please enter a valid 6-digit numeric OTP code.' }, { status: 400 })
    }

    if (newPassword.length < 6 || newPassword.length > 128) {
      return NextResponse.json({ error: 'New password must be between 6 and 128 characters long' }, { status: 400 })
    }

    const dotIndex = resetToken.indexOf('.')
    if (dotIndex === -1) {
      return NextResponse.json({ error: 'Invalid or malformed reset token' }, { status: 400 })
    }

    const payloadB64 = resetToken.slice(0, dotIndex)
    const signature = resetToken.slice(dotIndex + 1)

    // Verify HMAC SHA256 signature with constant-time comparison
    const expectedSignature = crypto.createHmac('sha256', authSecret).update(payloadB64).digest('hex')
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expectedSignature)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid signature or tampered session' }, { status: 403 })
    }

    let parsed: { uid: string; oh: string; exp: number; fp: string }
    try {
      parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'))
    } catch {
      return NextResponse.json({ error: 'Invalid reset token payload' }, { status: 400 })
    }

    const { uid: userId, oh: otpHash, exp: expiresAt, fp: pwdFp } = parsed
    if (!userId || !otpHash || !expiresAt || !pwdFp) {
      return NextResponse.json({ error: 'Incomplete reset token' }, { status: 400 })
    }

    if (Date.now() > expiresAt) {
      return NextResponse.json({ error: 'OTP has expired. Please request a new code.' }, { status: 400 })
    }

    const clientIp = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    if (getFailedCount(`uid:${userId}`) >= 5 || getFailedCount(`ip:${clientIp}`) >= 15) {
      return NextResponse.json(
        { error: 'Maximum verification attempts exceeded. Please request a new OTP code.' },
        { status: 429 }
      )
    }

    const user = await prisma.user.findUnique({ where: { id: userId } })
    if (!user) {
      return NextResponse.json({ error: 'Account no longer exists.' }, { status: 404 })
    }

    // Enforce single-use token: if password already changed since OTP was issued, reject replay
    const currentFp = crypto.createHash('sha256').update(user.password).digest('hex').slice(0, 16)
    if (currentFp !== pwdFp) {
      return NextResponse.json(
        { error: 'This OTP code has already been used. Please request a new code if needed.' },
        { status: 400 }
      )
    }

    // Verify OTP against hashed OTP
    const isOtpValid = await bcrypt.compare(cleanOtp, otpHash)
    if (!isOtpValid) {
      recordFailedAttempt(`uid:${userId}`)
      recordFailedAttempt(`ip:${clientIp}`)
      return NextResponse.json(
        { error: 'Incorrect 6-digit OTP code. Please check and try again.' },
        { status: 400 }
      )
    }

    // Clear failed attempts and update password
    failedOtpAttemptsMap.delete(`uid:${userId}`)
    const hashedPassword = await bcrypt.hash(newPassword, 12)
    await prisma.user.update({
      where: { id: userId },
      data: { password: hashedPassword },
    })

    return NextResponse.json({
      success: true,
      message: 'Password reset successful! You can now sign in with your new password.',
    })
  } catch (error: any) {
    console.error('verify-otp error:', error)
    return NextResponse.json({ error: error.message || 'Failed to verify OTP' }, { status: 500 })
  }
}
