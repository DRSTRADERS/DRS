'use client'

import { useState, useRef, useEffect } from 'react'
import { signIn, getProviders } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { 
  Loader2, 
  AlertCircle, 
  Mail, 
  Phone, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  KeyRound, 
  CheckCircle2, 
  Sparkles,
  ShieldCheck,
  Send
} from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get('callbackUrl') || '/'

  // Page mode: 'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success'
  const [mode, setMode] = useState<'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success'>('login')

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const urlError = searchParams.get('error')
  const initialError = urlError === 'Configuration'
    ? 'Please sign in with your email or phone number and password.'
    : urlError ? 'Authentication error. Please sign in with your credentials.' : ''
  const [error, setError] = useState(initialError)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [googleNotice, setGoogleNotice] = useState<string | null>(null)

  // Forgot password state
  const [forgotIdentifier, setForgotIdentifier] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotError, setForgotError] = useState<string | null>(null)
  const [resetToken, setResetToken] = useState('')
  const [maskedTarget, setMaskedTarget] = useState('')
  const [previewOtp, setPreviewOtp] = useState<string | null>(null)
  
  // OTP input state (6 digits)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])

  // New password state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const [canResend, setCanResend] = useState(false)

  // 3D Card Tilt effect
  const cardRef = useRef<HTMLDivElement>(null)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 })

  // Mouse move handler for 3D tilt
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    
    // Max tilt: 10 degrees
    const tiltX = -((y - centerY) / centerY) * 8
    const tiltY = ((x - centerX) / centerX) * 8
    
    setTilt({ x: tiltX, y: tiltY })
    setGlare({
      x: (x / rect.width) * 100,
      y: (y / rect.height) * 100,
      opacity: 0.18,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 })
    setGlare({ x: 50, y: 50, opacity: 0 })
  }

  // Resend OTP countdown
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (mode === 'forgot-step2' && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(prev => prev - 1)
      }, 1000)
    } else if (resendTimer === 0) {
      setCanResend(true)
    }
    return () => clearInterval(interval)
  }, [mode, resendTimer])

  // Login handler
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await signIn('credentials', {
      redirect: false,
      email,
      password,
    })

    if (res?.error) {
      setError('Invalid email/mobile or password. Please try again.')
      setLoading(false)
    } else {
      router.push(callbackUrl)
      router.refresh()
    }
  }

  // Google sign in handler
  const handleGoogleSignIn = async () => {
    setGoogleLoading(true)
    setGoogleNotice(null)
    try {
      const providers = await getProviders()
      if (providers?.google) {
        await signIn('google', { callbackUrl })
      } else {
        setGoogleNotice(
          'Google Sign-In is not configured yet. Sign in below with your email/phone and password, or use Forgot Password.'
        )
      }
    } catch (err: any) {
      console.error('Google sign-in error:', err)
      setGoogleNotice('Unable to initiate Google sign-in. Please sign in with credentials.')
    } finally {
      setGoogleLoading(false)
    }
  }

  // Request OTP handler
  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (!forgotIdentifier.trim()) {
      setForgotError('Please enter your email address or mobile number.')
      return
    }

    setForgotLoading(true)
    setForgotError(null)

    try {
      const res = await fetch('/api/auth/forgot-password/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: forgotIdentifier }),
      })
      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to send OTP')
      }

      setResetToken(data.resetToken)
      setMaskedTarget(data.maskedIdentifier)
      setPreviewOtp(data.previewOtp || null)
      setResendTimer(30)
      setCanResend(false)
      setOtpDigits(['', '', '', '', '', ''])
      setMode('forgot-step2')
      
      // Auto-focus first OTP input on transition
      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 150)
    } catch (err: any) {
      setForgotError(err.message || 'Unable to send OTP. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  // OTP input change handling
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newDigits = [...otpDigits]
    newDigits[index] = value.slice(-1)
    setOtpDigits(newDigits)

    // Auto-advance
    if (value && index < 5) {
      otpInputRefs.current[index + 1]?.focus()
    }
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
      const digits = pasted.split('')
      setOtpDigits(digits)
      otpInputRefs.current[5]?.focus()
    }
  }

  // Verify OTP and reset password
  const handleVerifyAndReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotError(null)

    const otpCode = otpDigits.join('')
    if (otpCode.length !== 6) {
      setForgotError('Please enter all 6 digits of the OTP code.')
      return
    }

    if (newPassword.length < 6) {
      setForgotError('Password must be at least 6 characters long.')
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
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password')
      }

      setMode('forgot-success')
      // Pre-fill email on sign in
      setEmail(forgotIdentifier)
    } catch (err: any) {
      setForgotError(err.message || 'Verification failed. Please check OTP and try again.')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <>
      <Header />
      
      {/* Main 3D Interactive Moving Container */}
      <main className="relative min-h-screen pt-20 pb-16 flex items-center justify-center overflow-hidden bg-[#0a0518] px-4 sm:px-6">
        
        {/* Animated Moving 3D Background Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Deep Ambient Glows */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-fuchsia-600/25 rounded-full blur-[128px] animate-float-orb-1" />
          <div className="absolute bottom-1/4 right-1/4 w-[420px] h-[420px] bg-amber-500/20 rounded-full blur-[140px] animate-float-orb-2" />
          <div className="absolute top-1/2 right-1/3 w-80 h-80 bg-purple-600/30 rounded-full blur-[110px] animate-float-orb-3" />
          <div className="absolute -bottom-20 left-1/3 w-[500px] h-72 bg-pink-600/15 rounded-full blur-[100px]" />

          {/* Floating 3D Geometric Glyphs & Sparkles */}
          <div className="absolute top-24 left-[15%] w-16 h-16 rounded-2xl bg-gradient-to-tr from-fuchsia-500/20 to-pink-500/10 border border-fuchsia-500/30 backdrop-blur-md rotate-12 animate-float-orb-1 hidden md:block" />
          <div className="absolute bottom-32 left-[12%] w-20 h-20 rounded-full bg-gradient-to-tr from-amber-500/20 to-orange-500/10 border border-amber-500/30 backdrop-blur-md -rotate-12 animate-float-orb-3 hidden md:block" />
          <div className="absolute top-40 right-[15%] w-24 h-24 rounded-3xl bg-gradient-to-tr from-purple-500/20 to-indigo-500/10 border border-purple-500/30 backdrop-blur-md rotate-45 animate-float-orb-2 hidden md:block" />
          <div className="absolute bottom-24 right-[12%] w-12 h-12 rounded-xl bg-gradient-to-tr from-pink-500/20 to-fuchsia-500/10 border border-pink-500/30 backdrop-blur-md rotate-6 animate-float-orb-1 hidden md:block" />

          {/* Moving 3D Perspective Grid Floor */}
          <div 
            className="absolute -bottom-24 left-[-50%] right-[-50%] h-96 opacity-25 animate-grid-move"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(217, 70, 239, 0.15) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 70, 239, 0.15) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
              transform: 'perspective(500px) rotateX(70deg)',
              transformOrigin: 'bottom center',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 80%)',
            }}
          />
        </div>

        {/* 3D Interactive Card Wrapper */}
        <div 
          className="relative z-10 w-full max-w-md perspective-1200"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          {/* Card Outer Shadow & Glow */}
          <div 
            ref={cardRef}
            className="relative rounded-3xl transition-transform duration-200 ease-out preserve-3d"
            style={{
              transform: `perspective(1200px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg) scale3d(1.01, 1.01, 1.01)`,
              boxShadow: '0 25px 60px -15px rgba(0, 0, 0, 0.7), 0 0 50px -10px rgba(192, 38, 211, 0.25)',
            }}
          >
            {/* Dynamic Moving Glare Overlay */}
            <div 
              className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-300 z-20"
              style={{
                background: `radial-gradient(circle at ${glare.x}% ${glare.y}%, rgba(255, 255, 255, ${glare.opacity}), transparent 60%)`,
              }}
            />

            {/* Glass Card Surface */}
            <div className="relative rounded-3xl bg-slate-900/85 backdrop-blur-2xl border border-white/15 p-6 sm:p-8 text-white overflow-hidden">
              
              {/* Inner ambient corner gradients */}
              <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-fuchsia-500/15 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-gradient-to-tr from-amber-500/10 via-transparent to-transparent pointer-events-none" />

              {/* Brand Header */}
              <div className="text-center mb-6 relative">
                {/* 3D Luxury Logo Badge */}
                <div className="relative inline-flex items-center justify-center mb-3">
                  <div className="w-16 h-16 rounded-2xl saree-gradient flex items-center justify-center shadow-lg shadow-fuchsia-500/30 ring-2 ring-amber-400/40 transform hover:scale-105 transition-transform duration-300">
                    <span className="text-white font-bold text-xl tracking-wider font-display">DRS</span>
                  </div>
                  <Sparkles className="w-4 h-4 text-amber-400 absolute -top-1 -right-1 animate-pulse" />
                </div>
                
                <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight bg-gradient-to-r from-white via-pink-100 to-amber-200 bg-clip-text text-transparent">
                  DRS TRADERS
                </h1>
                <p className="text-xs text-gray-400 mt-1 uppercase tracking-widest font-medium">
                  {mode === 'login' ? 'Luxury Sarees & Pure Cocopeat' : 'Account Security & Access'}
                </p>
              </div>

              {/* -------------------- MODE 1: SIGN IN -------------------- */}
              {mode === 'login' && (
                <div className="animate-fadeIn">
                  <div className="text-center mb-6">
                    <h2 className="text-lg font-semibold text-gray-200">Welcome Back</h2>
                    <p className="text-xs text-gray-400 mt-0.5">Sign in to your DRS TRADERS account</p>
                  </div>

                  {error && (
                    <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>{error}</span>
                    </div>
                  )}

                  <form onSubmit={handleLogin} className="space-y-4">
                    {/* Email/Mobile Field */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                        Email or Mobile Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          placeholder="e.g. you@example.com or 9876543210"
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200"
                        />
                        <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    {/* Password Field with Forgot Link */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotIdentifier(email)
                            setForgotError(null)
                            setMode('forgot-step1')
                          }}
                          className="text-xs font-semibold text-fuchsia-400 hover:text-pink-300 transition-colors flex items-center gap-1 hover:underline"
                        >
                          <KeyRound className="w-3 h-3" />
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200"
                        />
                        <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="p-1 text-gray-400 hover:text-white transition-colors absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Sign In Button */}
                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full py-3 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/30 hover:shadow-fuchsia-600/50 transition-all duration-200 flex items-center justify-center gap-2 mt-6 active:scale-[0.99] disabled:opacity-50"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Signing In...</span>
                        </>
                      ) : (
                        <span>Sign In</span>
                      )}
                    </button>
                  </form>

                  {/* Divider */}
                  <div className="relative my-6">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10" />
                    </div>
                    <div className="relative flex justify-center text-xs uppercase">
                      <span className="px-2 bg-slate-900 text-gray-400">Or continue with</span>
                    </div>
                  </div>

                  {googleNotice && (
                    <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl text-xs leading-relaxed flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                      <span>{googleNotice}</span>
                    </div>
                  )}

                  {/* Google Sign In */}
                  <button
                    onClick={handleGoogleSignIn}
                    disabled={googleLoading}
                    className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/15 rounded-xl text-gray-200 font-medium text-sm transition-all duration-200 disabled:opacity-50 active:scale-[0.99]"
                  >
                    {googleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                    )}
                    <span>{googleLoading ? 'Connecting...' : 'Sign in with Google'}</span>
                  </button>

                  <div className="mt-6 text-center text-xs text-gray-400">
                    Don&apos;t have an account?{' '}
                    <Link href="/register" className="text-fuchsia-400 font-semibold hover:text-pink-300 transition-colors">
                      Create an account
                    </Link>
                  </div>
                </div>
              )}

              {/* -------------------- MODE 2: FORGOT STEP 1 (REQUEST OTP) -------------------- */}
              {mode === 'forgot-step1' && (
                <div className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-4">
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                    </button>
                    <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-semibold border border-fuchsia-500/30">
                      Step 1 of 2
                    </span>
                  </div>

                  <div className="text-center mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-fuchsia-500/20 border border-fuchsia-500/30 text-fuchsia-400 flex items-center justify-center mx-auto mb-3">
                      <KeyRound className="w-6 h-6" />
                    </div>
                    <h2 className="text-lg font-bold text-white">Reset Password</h2>
                    <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                      Enter your registered email address or mobile number to receive a secure 6-digit OTP code.
                    </p>
                  </div>

                  {forgotError && (
                    <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <form onSubmit={handleRequestOtp} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                        Email or Mobile Number
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          required
                          value={forgotIdentifier}
                          onChange={e => setForgotIdentifier(e.target.value)}
                          placeholder="e.g. you@example.com or 9876543210"
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200"
                        />
                        {forgotIdentifier.includes('@') ? (
                          <Mail className="w-4 h-4 text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        ) : (
                          <Phone className="w-4 h-4 text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        )}
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={forgotLoading}
                      className="w-full py-3 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/30 transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50"
                    >
                      {forgotLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending OTP Code...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Send 6-Digit OTP</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* -------------------- MODE 3: FORGOT STEP 2 (ENTER OTP & NEW PASSWORD) -------------------- */}
              {mode === 'forgot-step2' && (
                <div className="animate-fadeIn">
                  <div className="flex items-center justify-between mb-4">
                    <button
                      type="button"
                      onClick={() => setMode('forgot-step1')}
                      className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" /> Change Destination
                    </button>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold border border-amber-500/30">
                      Step 2 of 2
                    </span>
                  </div>

                  <div className="text-center mb-5">
                    <h2 className="text-lg font-bold text-white">Enter OTP Code</h2>
                    <p className="text-xs text-gray-400 mt-1">
                      Code sent to <span className="font-semibold text-gray-200">{maskedTarget}</span>
                    </p>
                  </div>

                  {previewOtp && (
                    <div className="p-3 mb-4 rounded-xl bg-fuchsia-500/10 border border-fuchsia-500/30 text-fuchsia-200 text-xs flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-400" />
                        <span>Security Code: <strong className="font-mono tracking-widest text-white text-sm">{previewOtp}</strong></span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          const digits = previewOtp.split('')
                          setOtpDigits(digits)
                        }}
                        className="px-2 py-1 bg-fuchsia-600/40 hover:bg-fuchsia-600 text-white rounded text-[11px] font-medium transition-colors"
                      >
                        Auto-fill
                      </button>
                    </div>
                  )}

                  {forgotError && (
                    <div className="p-3 mb-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  <form onSubmit={handleVerifyAndReset} className="space-y-4">
                    {/* 6 Digit OTP Input Boxes */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-2 uppercase tracking-wider text-center">
                        6-Digit Security Code
                      </label>
                      <div className="flex justify-between gap-2 onPaste={handleOtpPaste}">
                        {otpDigits.map((digit, idx) => (
                          <input
                            key={idx}
                            ref={el => { otpInputRefs.current[idx] = el }}
                            type="text"
                            inputMode="numeric"
                            maxLength={1}
                            value={digit}
                            onChange={e => handleOtpChange(idx, e.target.value)}
                            onKeyDown={e => handleOtpKeyDown(idx, e)}
                            className="w-12 h-12 text-center text-lg font-bold bg-white/5 border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-fuchsia-500 focus:border-transparent transition-all"
                          />
                        ))}
                      </div>
                      
                      {/* Resend Timer */}
                      <div className="text-center mt-2.5">
                        {canResend ? (
                          <button
                            type="button"
                            onClick={() => handleRequestOtp()}
                            className="text-xs text-fuchsia-400 hover:text-pink-300 font-semibold transition-colors"
                          >
                            Didn&apos;t receive code? Resend OTP
                          </button>
                        ) : (
                          <span className="text-xs text-gray-500">
                            Resend code in {resendTimer}s
                          </span>
                        )}
                      </div>
                    </div>

                    {/* New Password */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          value={newPassword}
                          onChange={e => setNewPassword(e.target.value)}
                          placeholder="At least 6 characters"
                          className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200"
                        />
                        <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <button
                          type="button"
                          onClick={() => setShowNewPassword(!showNewPassword)}
                          className="p-1 text-gray-400 hover:text-white transition-colors absolute right-3 top-1/2 -translate-y-1/2"
                        >
                          {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                        Confirm New Password
                      </label>
                      <div className="relative">
                        <input
                          type={showNewPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={e => setConfirmPassword(e.target.value)}
                          placeholder="Re-type your password"
                          className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200"
                        />
                        <ShieldCheck className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={resetLoading}
                      className="w-full py-3 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/30 transition-all duration-200 flex items-center justify-center gap-2 active:scale-[0.99] disabled:opacity-50 mt-6"
                    >
                      {resetLoading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Updating Password...</span>
                        </>
                      ) : (
                        <span>Verify OTP & Reset Password</span>
                      )}
                    </button>
                  </form>
                </div>
              )}

              {/* -------------------- MODE 4: SUCCESS STATE -------------------- */}
              {mode === 'forgot-success' && (
                <div className="text-center py-6 animate-fadeIn">
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4 animate-bounce">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>
                  <h2 className="text-xl font-bold text-white mb-2">Password Reset Complete!</h2>
                  <p className="text-xs text-gray-400 max-w-xs mx-auto mb-6">
                    Your password has been successfully updated. You can now sign in with your new credentials.
                  </p>
                  <button
                    type="button"
                    onClick={() => setMode('login')}
                    className="w-full py-3 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg transition-all duration-200"
                  >
                    Sign In Now
                  </button>
                </div>
              )}

            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  )
}
