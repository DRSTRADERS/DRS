import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import crypto from 'crypto'
import bcrypt from 'bcryptjs'
import { getAuthSecret } from '@/lib/authSecret'

const authSecret = getAuthSecret()

const failedOtpAttemptsMap = new Map<string, number>()

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { resetToken, otp, newPassword } = body

    if (!resetToken || !otp || !newPassword) {
      return NextResponse.json({ error: 'Reset token, OTP code, and new password are required' }, { status: 400 })
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'New password must be at least 6 characters long' }, { status: 400 })
    }

    // Decode base64url resetToken
    let rawString = ''
    try {
      rawString = Buffer.from(resetToken, 'base64url').toString('utf8')
    } catch {
      return NextResponse.json({ error: 'Invalid or corrupt reset token' }, { status: 400 })
    }

    const lastPipe = rawString.lastIndexOf('|')
    if (lastPipe === -1) {
      return NextResponse.json({ error: 'Malformed reset token' }, { status: 400 })
    }

    const payload = rawString.slice(0, lastPipe)
    const signature = rawString.slice(lastPipe + 1)

    // Verify cryptographic signature with constant-time comparison
    const expectedSignature = crypto.createHmac('sha256', authSecret).update(payload).digest('hex')
    const sigBuf = Buffer.from(signature)
    const expBuf = Buffer.from(expectedSignature)
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return NextResponse.json({ error: 'Invalid signature or expired session' }, { status: 403 })
    }

    const parts = payload.split('|')
    if (parts.length < 4) {
      return NextResponse.json({ error: 'Invalid token structure' }, { status: 400 })
    }

    const [userId, email, otpHash, expiresAtStr] = parts
    const expiresAt = parseInt(expiresAtStr, 10)

    if (Date.now() > expiresAt) {
      return NextResponse.json({ error: 'OTP has expired. Please request a new code.' }, { status: 400 })
    }

    // Brute force protection: limit to 5 failed attempts per user
    const currentFailed = failedOtpAttemptsMap.get(userId) || 0
    if (currentFailed >= 5) {
      return NextResponse.json({ error: 'Maximum verification attempts exceeded. Please request a new code.' }, { status: 429 })
    }

    // Verify OTP against hashed OTP
    const isOtpValid = await bcrypt.compare(otp.trim(), otpHash)
    if (!isOtpValid) {
      failedOtpAttemptsMap.set(userId, currentFailed + 1)
      return NextResponse.json({ error: 'Incorrect 6-digit OTP code. Please check and try again.' }, { status: 400 })
    }

    // Clear failed attempts on success
    failedOtpAttemptsMap.delete(userId)

    // Hash new password and update in database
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
