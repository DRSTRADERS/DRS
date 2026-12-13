'use client'
import { useState, useEffect, useRef } from 'react'
import { signIn, getProviders } from 'next-auth/react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Loader2,
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
  KeyRound,
  Send,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  MessageCircle,
  Phone,
  Check,
} from 'lucide-react'

type AdminAuthMode = 'login' | 'otp-login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success'

export default function AdminLoginPage() {
  const [mode, setMode] = useState<AdminAuthMode>('login')

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Worker / Staff Email OTP Login state
  const [otpEmail, setOtpEmail] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [loginOtpToken, setLoginOtpToken] = useState('')
  const [loginOtpCode, setLoginOtpCode] = useState('')
  const [loginOtpNotice, setLoginOtpNotice] = useState('')
  const [loginOtpSending, setLoginOtpSending] = useState(false)

  useEffect(() => {
    getProviders()
      .then((provs) => setIsGoogleConfigured(Boolean(provs?.google)))
      .catch(() => setIsGoogleConfigured(false))

    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const errParam = params.get('error')
      if (errParam === 'AccessRevoked') {
        setError('Your worker admin access has been paused or removed. Contact the store owner.')
      }
    }
  }, [])

  // OTP Forgot Password state
  const [forgotIdentifier, setForgotIdentifier] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotError, setForgotError] = useState<string | null>(null)
  const [resetToken, setResetToken] = useState('')
  const [maskedTarget, setMaskedTarget] = useState('')
  const [deliveryInfo, setDeliveryInfo] = useState<{
    message?: string
    isLiveDelivered?: boolean
    emailDelivered?: boolean
    smsDelivered?: boolean
    waDelivered?: boolean
    whatsappSupportUrl?: string
  } | null>(null)

  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (mode === 'forgot-step2' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1)
      }, 1000)
    } else if (resendTimer === 0) {
      setCanResend(true)
    }
    return () => clearInterval(interval)
  }, [mode, resendTimer])

  const switchMode = (nextMode: AdminAuthMode) => {
    setError('')
    setForgotError(null)
    setMode(nextMode)
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const result = await signIn('credentials', {
      email: email.trim(),
      password,
      redirect: false,
    })

    if (result?.error) {
      const msg =
        result.error !== 'CredentialsSignin'
          ? result.error
          : 'Invalid admin credentials. Please verify your email/phone and password.'
      setError(msg)
      setLoading(false)
      return
    }

    // Verify user actually holds admin or worker role before redirecting to /admin
    try {
      const sessionRes = await fetch('/api/auth/session')
      const sessionData = await sessionRes.json()
      const userRole = sessionData?.user?.role
      if (userRole !== 'admin' && userRole !== 'worker') {
        setError('This account does not have Admin or Worker access. Ask the store owner to add your email in Worker Access.')
        setLoading(false)
        return
      }
    } catch {
      // Proceed to /admin; middleware & layout enforce role check server-side
    }

    window.location.href = '/admin'
  }

  const handleSendLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loginOtpSending) return
    const cleanId = otpEmail.trim()
    if (!cleanId) {
      setError('Please enter your authorized email address.')
      return
    }
    setLoginOtpSending(true)
    setError('')
    setLoginOtpNotice('')
    try {
      const res = await fetch('/api/auth/login-otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: cleanId, channel: 'email' }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send login OTP')
      setLoginOtpToken(data.otpToken)
      setOtpSent(true)
      setLoginOtpNotice(data.message || '6-digit login OTP sent to your email.')
    } catch (err: any) {
      setError(err.message || 'Failed to send OTP')
    } finally {
      setLoginOtpSending(false)
    }
  }

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    if (loading) return
    if (!/^\d{6}$/.test(loginOtpCode.trim())) {
      setError('Please enter the 6-digit OTP sent to your email.')
      return
    }
    setLoading(true)
    setError('')
    const result = await signIn('credentials', {
      otpToken: loginOtpToken,
      otp: loginOtpCode.trim(),
      redirect: false,
    })
    if (result?.error) {
      setError(result.error !== 'CredentialsSignin' ? result.error : 'Invalid or expired OTP code.')
      setLoading(false)
      return
    }
    try {
      const sessionRes = await fetch('/api/auth/session')
      const sessionData = await sessionRes.json()
      const userRole = sessionData?.user?.role
      if (userRole !== 'admin' && userRole !== 'worker') {
        setError('This email is not authorized for the Admin/Worker Portal. Ask the store owner to grant access in Worker Access.')
        setLoading(false)
        return
      }
    } catch {}
    window.location.href = '/admin'
  }

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (forgotLoading) return
    if (!forgotIdentifier.trim()) {
      setForgotError('Please enter your admin email address or mobile number.')
      return
    }

    setForgotLoading(true)
    setForgotError(null)

    try {
      const res = await fetch('/api/auth/forgot-password/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: forgotIdentifier.trim() }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to send OTP')

      setResetToken(data.resetToken)
      setMaskedTarget(data.maskedIdentifier)
      setDeliveryInfo({
        message: data.message,
        isLiveDelivered: data.isLiveDelivered,
        emailDelivered: data.emailDelivered,
        smsDelivered: data.smsDelivered,
        waDelivered: data.waDelivered,
        whatsappSupportUrl: data.whatsappSupportUrl,
      })
      setResendTimer(30)
      setCanResend(false)
      setOtpDigits(['', '', '', '', '', ''])
      setMode('forgot-step2')

      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 150)
    } catch (err: any) {
      setForgotError(err.message || 'Unable to send OTP. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const next = [...otpDigits]
    next[index] = value.slice(-1)
    setOtpDigits(next)
    if (value && index < 5) otpInputRefs.current[index + 1]?.focus()
  }

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').trim()
    if (/^\d{6}$/.test(pasted)) {
      setOtpDigits(pasted.split(''))
      otpInputRefs.current[5]?.focus()
    }
  }

  const handleVerifyAndReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotError(null)
    const otpCode = otpDigits.join('')
    if (otpCode.length !== 6) {
      setForgotError('Please enter all 6 digits of the OTP code.')
      return
    }
    if (newPassword.length < 6) {
      setForgotError('Password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setForgotError('Passwords do not match. Please verify.')
      return
    }

    setResetLoading(true)
    try {
      const res = await fetch('/api/auth/forgot-password/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resetToken,
          otp: otpCode,
          newPassword,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to reset password')

      setEmail(forgotIdentifier.trim())
      setPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setMode('forgot-success')
    } catch (err: any) {
      setForgotError(err.message || 'Verification failed. Please check OTP and try again.')
    } finally {
      setResetLoading(false)
    }
  }

  const isOtpComplete = otpDigits.every((d) => d.length === 1)

  return (
    <div className="min-h-screen bg-[#0C0817] flex items-center justify-center px-4 py-8 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-stone-900/80 backdrop-blur-2xl border border-stone-800 rounded-3xl p-8 sm:p-10 shadow-2xl">
          {/* Header & Logo */}
          <div className="text-center mb-7">
            <Link href="/" className="inline-block group mb-4">
              <div className="w-20 h-20 mx-auto rounded-2xl bg-black border-2 border-amber-500/40 p-1 flex items-center justify-center shadow-lg group-hover:scale-105 group-hover:border-amber-400 transition-all">
                <Image
                  src="/logo.jpg"
                  alt="DRS TRADERS"
                  width={72}
                  height={72}
                  className="w-full h-full object-contain rounded-xl"
                  priority
                />
              </div>
            </Link>
            <h1 className="font-serif text-2xl font-bold text-white tracking-wide">
              DRS TRADERS
            </h1>
            <div className="flex items-center justify-center gap-1.5 mt-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
              <p className="text-amber-400/90 text-xs font-semibold uppercase tracking-wider">
                {mode === 'login' || mode === 'otp-login'
                  ? 'Owner & Worker Admin Portal'
                  : 'Admin OTP Password Reset'}
              </p>
            </div>
            <p className="text-stone-400 text-xs mt-1">
              {mode === 'login' || mode === 'otp-login'
                ? 'Authorized management & staff access for store administration'
                : 'Verify your identity via 6-digit OTP'}
            </p>
          </div>

          {(mode === 'login' || mode === 'otp-login') && (
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-stone-950/80 border border-stone-800 mb-5">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                  mode === 'login'
                    ? 'bg-amber-500 text-stone-950 shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                Password Sign-In
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpEmail(email)
                  switchMode('otp-login')
                }}
                className={`py-2 px-3 rounded-xl text-xs font-semibold transition-all ${
                  mode === 'otp-login'
                    ? 'bg-amber-500 text-stone-950 shadow'
                    : 'text-stone-400 hover:text-white'
                }`}
              >
                Worker Email OTP
              </button>
            </div>
          )}

          {mode === 'otp-login' && (
            <div className="space-y-4">
              {!otpSent ? (
                <form onSubmit={handleSendLoginOtp} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                      Authorized Worker / Admin Email
                    </label>
                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="worker@gmail.com"
                        value={otpEmail}
                        onChange={(e) => setOtpEmail(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                      />
                      <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    </div>
                  </div>
                  {error && (
                    <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={loginOtpSending}
                    className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-fuchsia-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loginOtpSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{loginOtpSending ? 'Sending 6-Digit OTP...' : 'Send 6-Digit Email OTP'}</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
                  {loginOtpNotice && (
                    <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-xs text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      <span>{loginOtpNotice}</span>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                      Enter 6-Digit Email OTP
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      required
                      placeholder="123456"
                      value={loginOtpCode}
                      onChange={(e) => setLoginOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      className="w-full px-4 py-3 text-center tracking-[0.4em] font-mono text-lg bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-600 focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500"
                    />
                  </div>
                  {error && (
                    <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 font-medium flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-fuchsia-600/30 flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
                    <span>{loading ? 'Verifying OTP...' : 'Verify & Open Console'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false)
                      setLoginOtpCode('')
                      setError('')
                    }}
                    className="w-full text-xs text-stone-400 hover:text-white py-1"
                  >
                    Change email or resend OTP
                  </button>
                </form>
              )}
            </div>
          )}

          {/* MODE 1: ADMIN LOGIN */}
          {mode === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                  Email or Mobile Number
                </label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="drstraders07@gmail.com or 6374966736"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoCapitalize="none"
                    autoCorrect="off"
                    spellCheck="false"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                  />
                  <Mail className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-medium text-stone-300 uppercase tracking-wider">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotIdentifier(email)
                      switchMode('forgot-step1')
                    }}
                    className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Forgot password / OTP?</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full pl-10 pr-10 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all"
                  />
                  <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="p-1 text-stone-400 hover:text-white transition-colors absolute right-3 top-1/2 -translate-y-1/2"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 font-medium flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold text-sm rounded-2xl transition-all shadow-lg shadow-fuchsia-600/30 hover:shadow-fuchsia-600/50 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Credentials...</span>
                  </>
                ) : (
                  <span>Access Admin Console</span>
                )}
              </button>
            </form>
          )}

          {(mode === 'login' || mode === 'otp-login') && isGoogleConfigured && (
            <div className="pt-3">
              <div className="relative my-3">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-stone-800" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase">
                  <span className="px-3 bg-[#0C0817] text-stone-500 font-medium">Or Admin &amp; Worker SSO</span>
                </div>
              </div>
              <button
                type="button"
                disabled={googleLoading}
                onClick={() => {
                  setGoogleLoading(true)
                  signIn('google', { callbackUrl: '/admin' })
                }}
                className="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-stone-700/80 rounded-xl text-stone-200 font-medium text-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-stone-400" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                )}
                <span>{googleLoading ? 'Connecting...' : 'Sign in with Registered Google Account'}</span>
              </button>
            </div>
          )}

          {/* MODE 2: REQUEST OTP */}
          {mode === 'forgot-step1' && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div className="flex items-center justify-between mb-1">
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="text-xs text-stone-400 hover:text-white flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                </button>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
                  Step 1 of 2
                </span>
              </div>

              {forgotError && (
                <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>{forgotError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                  Registered Admin Email or Mobile
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={forgotIdentifier}
                    onChange={(e) => setForgotIdentifier(e.target.value)}
                    placeholder="drstraders07@gmail.com or 6374966736"
                    className="w-full pl-10 pr-4 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  />
                  {forgotIdentifier.includes('@') ? (
                    <Mail className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  ) : (
                    <Phone className="w-4 h-4 text-amber-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={forgotLoading}
                className="w-full py-3.5 px-4 saree-gradient text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {forgotLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending OTP...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send 6-Digit OTP</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* MODE 3: VERIFY OTP & SET NEW PASSWORD */}
          {mode === 'forgot-step2' && (
            <form onSubmit={handleVerifyAndReset} className="space-y-4">
              <div className="flex items-center justify-between mb-1">
                <button
                  type="button"
                  onClick={() => switchMode('forgot-step1')}
                  className="text-xs text-stone-400 hover:text-white flex items-center gap-1"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Change Destination
                </button>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold">
                  Step 2 of 2
                </span>
              </div>

              {deliveryInfo?.isLiveDelivered ? (
                <div className="p-3 rounded-xl bg-emerald-950/50 border border-emerald-500/35 text-emerald-200 text-xs flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                  <span>{deliveryInfo.message}</span>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-950/40 border border-amber-500/30 text-amber-200 text-xs space-y-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                    <span>
                      {deliveryInfo?.message || `Live Email/SMS gateways are not active for ${maskedTarget}.`}
                    </span>
                  </div>
                  {deliveryInfo?.whatsappSupportUrl && (
                    <a
                      href={deliveryInfo.whatsappSupportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Verify via WhatsApp (+91 6374966736)</span>
                    </a>
                  )}
                </div>
              )}

              {forgotError && (
                <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>{forgotError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2 text-center">
                  Enter 6-Digit OTP ({maskedTarget})
                </label>
                <div className="flex justify-between gap-2" onPaste={handleOtpPaste}>
                  {otpDigits.map((digit, idx) => (
                    <input
                      key={idx}
                      ref={(el) => {
                        otpInputRefs.current[idx] = el
                      }}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                      className={`w-11 h-12 text-center text-lg font-bold rounded-xl text-white border bg-stone-950/70 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                        isOtpComplete ? 'border-emerald-500' : digit ? 'border-amber-500/70' : 'border-stone-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="text-center mt-2.5">
                  {canResend ? (
                    <button
                      type="button"
                      disabled={forgotLoading}
                      onClick={() => handleRequestOtp()}
                      className="text-xs text-amber-400 hover:text-amber-300 font-semibold inline-flex items-center gap-1 disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${forgotLoading ? 'animate-spin' : ''}`} />
                      <span>{forgotLoading ? 'Resending...' : 'Resend OTP Code'}</span>
                    </button>
                  ) : (
                    <span className="text-xs text-stone-500 font-mono">Resend code in {resendTimer}s</span>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-1.5">
                  New Admin Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-10 pr-10 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white text-sm"
                  />
                  <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="p-1 text-stone-400 hover:text-white absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type={showNewPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type password"
                  className="w-full px-4 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={resetLoading}
                className="w-full py-3.5 px-4 saree-gradient text-white font-bold text-sm rounded-2xl flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {resetLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Updating Password...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Verify OTP & Save Password</span>
                  </>
                )}
              </button>
            </form>
          )}

          {/* MODE 4: SUCCESS */}
          {mode === 'forgot-success' && (
            <div className="text-center py-4 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h2 className="text-lg font-bold text-white">Password Updated!</h2>
              <p className="text-xs text-stone-400">
                Your admin password has been securely updated. You can now access the Admin Console.
              </p>
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="w-full py-3.5 px-4 saree-gradient text-white font-bold text-sm rounded-2xl"
              >
                Sign In to Admin Console
              </button>
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-6 border-t border-stone-800/80 flex items-center justify-between text-xs text-stone-400">
            <Link href="/" className="inline-flex items-center gap-1.5 text-stone-400 hover:text-white transition-colors">
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
            </Link>
            <Link href="/login" className="text-amber-400 hover:text-amber-300 transition-colors">
              Customer Sign In
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
