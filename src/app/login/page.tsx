'use client'

import { useState, useRef, useEffect, Suspense } from 'react'
import { signIn, getProviders } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/layout/Footer'
import { 
  motion, 
  AnimatePresence 
} from 'framer-motion'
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
  Send,
  RefreshCw,
  Zap,
  Shield,
  Truck,
  Check,
  MessageCircle,
  ShoppingBag,
  Smartphone
} from 'lucide-react'

// Fluid spring physics configurations for Apple/Linear-grade motion
const smoothSpring = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 24 : -24,
    opacity: 0,
    scale: 0.985,
  }),
  center: {
    x: 0,
    opacity: 1,
    scale: 1,
    transition: {
      x: smoothSpring,
      opacity: { duration: 0.22 },
      scale: smoothSpring,
    },
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 24 : -24,
    opacity: 0,
    scale: 0.985,
    transition: {
      x: { duration: 0.18, ease: 'easeIn' },
      opacity: { duration: 0.16 },
    },
  }),
}

const itemStaggerVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.04,
      duration: 0.3,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
}

function LoginFormContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const rawCallbackUrl = searchParams.get('callbackUrl') || '/'
  // Prevent Open Redirect attacks: allow only same-origin relative paths
  const callbackUrl = rawCallbackUrl.startsWith('/') && !rawCallbackUrl.startsWith('//') ? rawCallbackUrl : '/'

  // Page mode: 'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success'
  const [mode, setMode] = useState<'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success'>('login')
  const [slideDirection, setSlideDirection] = useState(1)
  const initialMethod = searchParams.get('method') === 'otp' ? 'otp' : 'password'
  const [loginMethod, setLoginMethod] = useState<'password' | 'otp'>(initialMethod)

  // Passwordless OTP Login state
  const [otpIdentifier, setOtpIdentifier] = useState('')
  const [otpChannel, setOtpChannel] = useState<'auto' | 'whatsapp' | 'sms' | 'email'>('auto')
  const [loginOtpToken, setLoginOtpToken] = useState('')
  const [loginOtpMasked, setLoginOtpMasked] = useState('')
  const [loginOtpDigits, setLoginOtpDigits] = useState(['', '', '', '', '', ''])
  const loginOtpRefs = useRef<(HTMLInputElement | null)[]>([])
  const [loginOtpSent, setLoginOtpSent] = useState(false)
  const [loginOtpLoading, setLoginOtpLoading] = useState(false)
  const [loginOtpVerifying, setLoginOtpVerifying] = useState(false)
  const [loginOtpResendTimer, setLoginOtpResendTimer] = useState(30)
  const [loginOtpDelivery, setLoginOtpDelivery] = useState<{
    message?: string
    isLiveDelivered?: boolean
    emailDelivered?: boolean
    smsDelivered?: boolean
    waDelivered?: boolean
    whatsappSupportUrl?: string
  } | null>(null)

  // Login form state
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
  const [isGoogleConfigured, setIsGoogleConfigured] = useState<boolean | null>(null)

  useEffect(() => {
    getProviders().then(provs => {
      setIsGoogleConfigured(Boolean(provs?.google))
    }).catch(() => {
      setIsGoogleConfigured(false)
    })
  }, [])

  // Forgot password form state
  const [forgotIdentifier, setForgotIdentifier] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)
  const [forgotError, setForgotError] = useState<string | null>(null)
  const [resetToken, setResetToken] = useState('')
  const [maskedTarget, setMaskedTarget] = useState('')
  const [previewOtp, setPreviewOtp] = useState<string | null>(null)
  const [deliveryInfo, setDeliveryInfo] = useState<{
    message?: string
    isLiveDelivered?: boolean
    emailDelivered?: boolean
    smsDelivered?: boolean
    waDelivered?: boolean
    whatsappSupportUrl?: string
  } | null>(null)
  
  // OTP input state (6 digits)
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', ''])
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([])

  // New password form state
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [resendTimer, setResendTimer] = useState(30)
  const [canResend, setCanResend] = useState(false)

  // Navigation mode transitions
  const changeMode = (newMode: 'login' | 'forgot-step1' | 'forgot-step2' | 'forgot-success', direction: number) => {
    setError('')
    setForgotError(null)
    setSlideDirection(direction)
    setMode(newMode)
  }

  // Resend OTP countdown (Passwordless Login)
  useEffect(() => {
    if (!loginOtpSent || loginOtpResendTimer <= 0) return
    const timer = setInterval(() => {
      setLoginOtpResendTimer(prev => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [loginOtpSent, loginOtpResendTimer])

  // Send Passwordless Login OTP
  const handleSendLoginOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault()
    if (loginOtpLoading) return
    const target = (otpIdentifier || email).trim()
    if (!target) {
      setError('Please enter your mobile number (+91) or email address.')
      return
    }
    setOtpIdentifier(target)
    setError('')
    setLoginOtpLoading(true)

    try {
      const res = await fetch('/api/auth/login-otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: target, channel: otpChannel }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Could not send OTP. Please check your mobile/email and try again.')
        setLoginOtpLoading(false)
        return
      }
      if (!data.isLiveDelivered) {
        setLoginOtpSent(false)
        setLoginOtpDelivery({
          message: data.message,
          isLiveDelivered: false,
          whatsappSupportUrl: data.whatsappSupportUrl,
        })
        setError(
          data.message ||
            'Live Email/SMS/WhatsApp keys are not configured yet. Please sign in with Password or configure your keys in Admin → Store Settings.'
        )
        setLoginOtpLoading(false)
        return
      }
      setLoginOtpToken(data.otpToken)
      setLoginOtpMasked(data.maskedIdentifier || target)
      setLoginOtpDelivery({
        message: data.message,
        isLiveDelivered: data.isLiveDelivered,
        emailDelivered: data.emailDelivered,
        smsDelivered: data.smsDelivered,
        waDelivered: data.waDelivered,
        whatsappSupportUrl: data.whatsappSupportUrl,
      })
      setLoginOtpDigits(['', '', '', '', '', ''])
      setLoginOtpSent(true)
      setLoginOtpResendTimer(30)
      setTimeout(() => loginOtpRefs.current[0]?.focus(), 120)
    } catch {
      setError('Network error while sending OTP. Please try again.')
    } finally {
      setLoginOtpLoading(false)
    }
  }

  // Verify Passwordless Login OTP via NextAuth Credentials
  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault()
    const code = loginOtpDigits.join('')
    if (code.length !== 6) {
      setError('Please enter the complete 6-digit OTP code.')
      return
    }
    setError('')
    setLoginOtpVerifying(true)
    try {
      const res = await signIn('credentials', {
        redirect: false,
        otpToken: loginOtpToken,
        otp: code,
      })
      if (res?.error) {
        setError(
          res.error !== 'CredentialsSignin'
            ? res.error
            : 'Invalid or expired OTP code. Please double-check and try again.'
        )
        setLoginOtpVerifying(false)
        return
      }

      try {
        const sessionRes = await fetch('/api/auth/session')
        const sessionData = await sessionRes.json()
        const isAdmin = sessionData?.user?.role === 'admin' || sessionData?.user?.role === 'worker'
        if (isAdmin && (callbackUrl === '/' || !callbackUrl || callbackUrl.includes('/login'))) {
          window.location.href = '/admin'
          return
        }
      } catch {}
      window.location.href = callbackUrl
    } catch {
      setError('Failed to verify OTP. Please try again.')
      setLoginOtpVerifying(false)
    }
  }

  const handleLoginOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const next = [...loginOtpDigits]
    if (value.length > 1) {
      const pasted = value.slice(0, 6).split('')
      pasted.forEach((digit, idx) => {
        if (index + idx < 6) next[index + idx] = digit
      })
      setLoginOtpDigits(next)
      const nextFocus = Math.min(index + pasted.length, 5)
      loginOtpRefs.current[nextFocus]?.focus()
      return
    }
    next[index] = value
    setLoginOtpDigits(next)
    if (value && index < 5) {
      loginOtpRefs.current[index + 1]?.focus()
    }
  }

  const handleLoginOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !loginOtpDigits[index] && index > 0) {
      loginOtpRefs.current[index - 1]?.focus()
    }
  }

  // Resend OTP countdown (Forgot Password)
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

    const cleanIdentifier = email.trim()
    const res = await signIn('credentials', {
      redirect: false,
      email: cleanIdentifier,
      password,
    })

    if (res?.error) {
      const msg =
        res.error !== 'CredentialsSignin'
          ? res.error
          : 'Invalid email/mobile or password. Please verify your credentials.'
      setError(msg)
      setLoading(false)
    } else {
      // Check session to determine admin vs customer destination
      try {
        const sessionRes = await fetch('/api/auth/session')
        const sessionData = await sessionRes.json()
        const isAdmin = sessionData?.user?.role === 'admin' || sessionData?.user?.role === 'worker'
        
        // If owner/admin logged in and callbackUrl is default '/', direct to /admin
        if (isAdmin && (callbackUrl === '/' || !callbackUrl || callbackUrl.includes('/login'))) {
          window.location.href = '/admin'
          return
        }
      } catch {}

      window.location.href = callbackUrl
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
    if (forgotLoading) return
    if (!forgotIdentifier.trim()) {
      setForgotError('Please enter your registered email address or mobile number.')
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
      changeMode('forgot-step2', 1)
      
      setTimeout(() => {
        otpInputRefs.current[0]?.focus()
      }, 150)
    } catch (err: any) {
      setForgotError(err.message || 'Unable to send OTP. Please try again.')
    } finally {
      setForgotLoading(false)
    }
  }

  // OTP input handler
  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return
    const newDigits = [...otpDigits]
    newDigits[index] = value.slice(-1)
    setOtpDigits(newDigits)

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

  // Password strength calculation
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: '', color: 'bg-gray-700' }
    let score = 0
    if (pwd.length >= 6) score += 1
    if (pwd.length >= 8) score += 1
    if (/[A-Z]/.test(pwd)) score += 1
    if (/[0-9]/.test(pwd)) score += 1
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1

    if (score <= 2) return { score: 1, text: 'Weak', color: 'bg-amber-500' }
    if (score <= 3) return { score: 2, text: 'Fair', color: 'bg-yellow-400' }
    if (score <= 4) return { score: 3, text: 'Good', color: 'bg-teal-400' }
    return { score: 4, text: 'Strong', color: 'bg-emerald-400' }
  }

  const strength = getPasswordStrength(newPassword)
  const isOtpComplete = otpDigits.every(d => d.length === 1)

  // Verify OTP & reset password
  const handleVerifyAndReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setForgotError(null)

    const otpCode = otpDigits.join('')
    if (otpCode.length !== 6) {
      setForgotError('Please enter all 6 digits of the OTP code.')
      return
    }

    if (newPassword.length < 8) {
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
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reset password')
      }

      changeMode('forgot-success', 1)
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
      
      {/* ========================================================================= */}
      {/* Modern Atmospheric Stage                                                  */}
      {/* ========================================================================= */}
      <main className="relative min-h-[calc(100dvh-110px)] lg:min-h-[calc(100dvh-82px)] py-6 sm:py-12 flex items-center justify-center overflow-hidden bg-[#06030c] px-3.5 sm:px-6">
        
        {/* Layer 1: Ambient Fluid Light Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
          <div className="absolute -top-36 -left-36 w-[520px] h-[520px] sm:w-[600px] sm:h-[600px] bg-gradient-to-br from-fuchsia-600/25 via-pink-600/15 to-transparent rounded-full blur-[110px] sm:blur-[140px] animate-float-orb-1" />
          <div className="hidden md:block absolute -bottom-36 -right-36 w-[650px] h-[650px] bg-gradient-to-tl from-amber-500/20 via-orange-600/12 to-transparent rounded-full blur-[160px] animate-float-orb-2" />
          <div className="hidden md:block absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-gradient-to-tr from-purple-700/25 via-indigo-600/15 to-transparent rounded-full blur-[130px] animate-float-orb-3" />
          <div className="hidden md:block absolute bottom-12 left-1/4 w-[400px] h-[400px] bg-gradient-to-r from-emerald-500/12 via-teal-600/8 to-transparent rounded-full blur-[120px]" />

          {/* Micro-dot Starfield Matrix */}
          <div 
            className="hidden sm:block absolute inset-0 opacity-[0.16]"
            style={{
              backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.65) 1px, transparent 1px)',
              backgroundSize: '28px 28px',
            }}
          />

          {/* 3D Moving Perspective Cyber-Spatial Floor Grid */}
          <div 
            className="hidden md:block absolute -bottom-24 left-[-50%] right-[-50%] h-[420px] opacity-25 animate-grid-move"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(217, 70, 239, 0.3) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 70, 239, 0.3) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              transform: 'perspective(550px) rotateX(74deg)',
              transformOrigin: 'bottom center',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 85%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 85%)',
            }}
          />
        </div>

        {/* ========================================================================= */}
        {/* Floating Satellite Badges (Desktop Only, Positioned Non-intrusively)      */}
        {/* ========================================================================= */}
        <div className="hidden xl:block absolute inset-0 max-w-6xl mx-auto pointer-events-none z-10">
          <div className="absolute top-32 left-4 animate-badge-float-1">
            <div className="px-4 py-2.5 rounded-2xl bg-[#110924]/80 border border-fuchsia-500/30 text-white shadow-xl shadow-fuchsia-950/50 backdrop-blur-xl flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl saree-gradient flex items-center justify-center text-white text-xs shadow-md">
                <ShoppingBag className="w-4 h-4 text-white" />
              </span>
              <div>
                <p className="text-xs font-bold text-white leading-tight">Heritage Silk Sarees</p>
                <p className="text-[10px] text-fuchsia-300">Kanchipuram • Banarasi</p>
              </div>
            </div>
          </div>

          <div className="absolute top-28 right-6 animate-badge-float-2">
            <div className="px-4 py-2.5 rounded-2xl bg-[#190a22]/80 border border-amber-400/35 text-white shadow-xl shadow-amber-950/50 backdrop-blur-xl flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl gold-gradient flex items-center justify-center text-stone-950 text-xs shadow-md">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-white leading-tight">Kubera Pattu &amp; Cotton</p>
                <p className="text-[10px] text-amber-200">Linen Cotton • Pure Silk</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-28 left-8 animate-badge-float-3">
            <div className="px-3.5 py-2 rounded-2xl bg-[#140f2b]/80 border border-amber-500/30 text-white shadow-xl shadow-amber-950/40 backdrop-blur-xl flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-semibold text-gray-200">256-Bit SSL Protection</span>
            </div>
          </div>

          <div className="absolute bottom-32 right-8 animate-badge-float-1">
            <div className="px-3.5 py-2 rounded-2xl bg-[#10142b]/80 border border-indigo-500/30 text-white shadow-xl shadow-indigo-950/40 backdrop-blur-xl flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-400" />
              <span className="text-[11px] font-semibold text-gray-200">Pan-India Tracked Express</span>
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* Main Solid Interactive Card (100% Reliable on Laptop & Mobile)            */}
        {/* ========================================================================= */}
        <motion.div 
          initial={{ opacity: 0, y: 25, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 w-full max-w-[450px]"
        >
          {/* Card Border Shell with Ambient Glow */}
          <div className="relative rounded-[28px] p-[1.5px] bg-gradient-to-b from-fuchsia-500/40 via-amber-400/20 to-indigo-500/30 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.8),0_0_50px_-10px_rgba(217,70,239,0.3)]">
            
            {/* Inner Glass Card Surface */}
            <motion.div 
              layout
              transition={{ layout: smoothSpring }}
              className="relative rounded-[26px] bg-[#0c071dee] backdrop-blur-2xl p-5 sm:p-8 text-white overflow-hidden border border-white/10"
            >
              
              {/* Corner Ambient Shimmers */}
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Brand Luxury Header */}
              <motion.div 
                className="text-center mb-6 relative z-10"
                layout
              >
                {/* Official DRS TRADERS Logo Image */}
                <motion.div 
                  className="relative inline-flex items-center justify-center mb-3"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.96 }}
                  transition={smoothSpring}
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl shadow-fuchsia-600/30 ring-2 ring-amber-400/60 relative bg-white flex items-center justify-center p-1.5">
                    <img 
                      src="/logo.jpg" 
                      alt="DRS TRADERS Logo" 
                      className="w-full h-full object-contain rounded-xl" 
                    />
                  </div>
                  <Sparkles className="w-5 h-5 text-amber-300 absolute -top-1.5 -right-1.5 animate-pulse" />
                </motion.div>
                
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-pink-100 to-amber-200 bg-clip-text text-transparent">
                  DRS TRADERS
                </h1>
                
                <div className="flex items-center justify-center gap-2 mt-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <p className="text-[11px] text-gray-400 uppercase tracking-widest font-semibold">
                    {mode === 'login' ? 'Royal Silk & Designer Sarees' : 'Secure Account Verification'}
                  </p>
                </div>
              </motion.div>

              {/* Mode Transition Manager */}
              <AnimatePresence custom={slideDirection} mode="wait">
                
                {/* ========================================================================= */}
                {/* MODE 1: LOGIN                                                             */}
                {/* ========================================================================= */}
                {mode === 'login' && (
                  <motion.div
                    key="login"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="relative z-10"
                  >
                    <div className="text-center mb-4">
                      <h2 className="text-base font-semibold text-gray-100">Welcome Back</h2>
                    </div>

                    {/* Method Switcher: Password vs Passwordless SMS/WhatsApp/Email OTP */}
                    <div className="grid grid-cols-2 gap-1.5 p-1 mb-5 rounded-xl bg-white/[0.05] border border-white/10">
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod('password')
                          setError('')
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          loginMethod === 'password'
                            ? 'saree-gradient text-white shadow-md shadow-fuchsia-600/30'
                            : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        <Lock className="w-3.5 h-3.5" />
                        <span>Password</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setLoginMethod('otp')
                          if (!otpIdentifier && email) setOtpIdentifier(email)
                          setError('')
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          loginMethod === 'otp'
                            ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-600/30'
                            : 'text-stone-400 hover:text-white'
                        }`}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>SMS / WhatsApp OTP</span>
                      </button>
                    </div>

                    {error && (
                      <motion.div 
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 mb-4 rounded-xl bg-red-500/15 border border-red-500/35 text-red-200 text-xs flex items-center gap-2.5 animate-shake"
                      >
                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        <span>{error}</span>
                      </motion.div>
                    )}

                    {loginMethod === 'password' ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                      {/* Email / Mobile Field */}
                      <motion.div custom={0} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                          Email or Mobile Number
                        </label>
                        <div className="relative group">
                          <input
                            type="text"
                            required
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            autoComplete="username"
                            enterKeyHint="next"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck="false"
                            placeholder="Email or 10-digit mobile"
                            className="w-full pl-10 pr-4 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200 cursor-text"
                          />
                          <Mail className="w-4 h-4 text-gray-400 group-focus-within:text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 pointer-events-none" />
                        </div>
                      </motion.div>

                      {/* Password Field */}
                      <motion.div custom={1} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-semibold text-gray-300 uppercase tracking-wider">
                            Password
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              setForgotIdentifier(email)
                              setForgotError(null)
                              changeMode('forgot-step1', 1)
                            }}
                            className="text-xs font-semibold text-fuchsia-400 hover:text-pink-300 transition-colors flex items-center gap-1 group cursor-pointer"
                          >
                            <KeyRound className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
                            <span>Forgot password?</span>
                          </button>
                        </div>
                        <div className="relative group">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            autoComplete="current-password"
                            enterKeyHint="done"
                            placeholder="••••••••"
                            className="w-full pl-10 pr-12 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200 cursor-text"
                          />
                          <Lock className="w-4 h-4 text-gray-400 group-focus-within:text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 pointer-events-none" />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            aria-label={showPassword ? 'Hide password' : 'Show password'}
                            aria-pressed={showPassword}
                            className="icon-hit-target p-2 text-gray-400 hover:text-white transition-colors absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </motion.div>

                      {/* Sign In CTA Button with Shimmer Wave */}
                      <motion.div custom={2} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <motion.button
                          type="submit"
                          disabled={loading}
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.985 }}
                          className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/35 hover:shadow-fuchsia-600/50 transition-all duration-200 flex items-center justify-center gap-2 mt-6 disabled:opacity-50 relative overflow-hidden cursor-pointer"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-button-sheen pointer-events-none" />

                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Signing In...</span>
                            </>
                          ) : (
                            <>
                              <span>Sign In</span>
                              <Zap className="w-4 h-4 text-amber-300" />
                            </>
                          )}
                        </motion.button>
                      </motion.div>
                    </form>
                    ) : !loginOtpSent ? (
                    <form onSubmit={handleSendLoginOtp} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                          Mobile Number (+91) or Email
                        </label>
                        <div className="relative group">
                          <input
                            type="text"
                            required
                            value={otpIdentifier}
                            onChange={e => setOtpIdentifier(e.target.value)}
                            autoComplete="username"
                            enterKeyHint="send"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck="false"
                            placeholder="Mobile (+91) or email"
                            className="w-full pl-10 pr-4 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/60 focus:border-emerald-500 transition-all duration-200 cursor-text"
                          />
                          <Smartphone className="w-4 h-4 text-gray-400 group-focus-within:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors duration-200 pointer-events-none" />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-400 mb-1.5 uppercase tracking-wider">
                          Receive OTP Via
                        </label>
                        <div className="grid grid-cols-4 gap-1.5">
                          {([
                            { id: 'auto', label: 'Fastest' },
                            { id: 'whatsapp', label: 'WhatsApp' },
                            { id: 'sms', label: 'SMS' },
                            { id: 'email', label: 'Email' },
                          ] as const).map(ch => (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => setOtpChannel(ch.id)}
                              className={`py-2 px-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                                otpChannel === ch.id
                                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200 shadow-sm'
                                  : 'bg-white/[0.03] border-white/10 text-stone-400 hover:text-white hover:border-white/20'
                              }`}
                            >
                              {ch.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loginOtpLoading}
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.985 }}
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/35 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {loginOtpLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending OTP...</span>
                          </>
                        ) : (
                          <>
                            <Send className="w-4 h-4" />
                            <span>Send Instant Login OTP</span>
                          </>
                        )}
                      </motion.button>
                      <p className="text-[11px] text-center text-stone-400 leading-relaxed">
                        New customers with a mobile or email are verified automatically — no separate password required.
                      </p>
                      {loginMethod === 'otp' && error && loginOtpDelivery && !loginOtpDelivery.isLiveDelivered && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-400/30 text-[11px] text-amber-200 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                            <button
                              type="button"
                              onClick={() => {
                                if (!email && otpIdentifier) setEmail(otpIdentifier)
                                setLoginMethod('password')
                                setError('')
                              }}
                              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold transition-colors cursor-pointer"
                            >
                              Use Password Login Instead
                            </button>
                            {loginOtpDelivery.whatsappSupportUrl && (
                              <a
                                href={loginOtpDelivery.whatsappSupportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-emerald-300 font-semibold underline hover:text-emerald-200"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>WhatsApp Help</span>
                              </a>
                            )}
                          </div>
                        </div>
                      )}
                    </form>
                    ) : (
                    <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
                      <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10 text-xs space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-stone-300">
                            Code sent to <strong className="text-white">{loginOtpMasked}</strong>
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setLoginOtpSent(false)
                              setError('')
                            }}
                            className="text-fuchsia-400 hover:text-pink-300 font-semibold text-[11px] cursor-pointer"
                          >
                            Change
                          </button>
                        </div>

                        {loginOtpDelivery?.isLiveDelivered ? (
                          <div className="flex flex-wrap gap-1.5">
                            {loginOtpDelivery.waDelivered && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-[10px] font-semibold">
                                ✓ WhatsApp Sent
                              </span>
                            )}
                            {loginOtpDelivery.smsDelivered && (
                              <span className="px-2 py-0.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-200 text-[10px] font-semibold">
                                ✓ SMS Sent
                              </span>
                            )}
                            {loginOtpDelivery.emailDelivered && (
                              <span className="px-2 py-0.5 rounded-full bg-fuchsia-500/20 border border-fuchsia-400/40 text-fuchsia-200 text-[10px] font-semibold">
                                ✓ Email Sent
                              </span>
                            )}
                          </div>
                        ) : (
                          <div className="text-[11px] text-amber-200/90 leading-relaxed">
                            <p>{loginOtpDelivery?.message}</p>
                            {loginOtpDelivery?.whatsappSupportUrl && (
                              <a
                                href={loginOtpDelivery.whatsappSupportUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1.5 inline-flex items-center gap-1.5 text-emerald-300 font-semibold underline hover:text-emerald-200"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                Request Login Help on WhatsApp
                              </a>
                            )}
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-gray-300 mb-2 text-center uppercase tracking-wider">
                          Enter 6-Digit OTP
                        </label>
                        <div className="flex justify-center gap-1.5 sm:gap-2">
                          {loginOtpDigits.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={el => {
                                loginOtpRefs.current[idx] = el
                              }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                              maxLength={6}
                              value={digit}
                              onChange={e => handleLoginOtpChange(idx, e.target.value)}
                              onKeyDown={e => handleLoginOtpKeyDown(idx, e)}
                              aria-label={`OTP digit ${idx + 1}`}
                              className="flex-1 min-w-0 max-w-[46px] h-12 text-center text-base sm:text-lg font-bold bg-white/[0.06] border border-white/15 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-emerald-400 transition-all"
                            />
                          ))}
                        </div>
                      </div>

                      <motion.button
                        type="submit"
                        disabled={loginOtpVerifying || loginOtpDigits.join('').length !== 6}
                        whileHover={{ scale: 1.015 }}
                        whileTap={{ scale: 0.985 }}
                        className="w-full py-3.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-600/35 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                      >
                        {loginOtpVerifying ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Verifying & Signing In...</span>
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="w-4 h-4" />
                            <span>Verify & Sign In</span>
                          </>
                        )}
                      </motion.button>

                      <div className="text-center text-xs text-stone-400">
                        {loginOtpResendTimer > 0 ? (
                          <span>Resend OTP in {loginOtpResendTimer}s</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleSendLoginOtp()}
                            disabled={loginOtpLoading}
                            className="text-emerald-300 hover:text-emerald-200 font-semibold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>Resend OTP</span>
                          </button>
                        )}
                      </div>
                    </form>
                    )}

                    {/* Modern Divider */}
                    <div className="relative my-6">
                      <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-white/10" />
                      </div>
                      <div className="relative flex justify-center text-xs uppercase">
                        <span className="px-3 bg-[#0c071d] text-gray-400 font-medium">{isGoogleConfigured ? 'Or continue with' : 'Fast Access'}</span>
                      </div>
                    </div>

                    {isGoogleConfigured ? (
                      <>
                        {googleNotice && (
                          <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/30 text-amber-200 rounded-xl text-xs leading-relaxed flex items-start gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                            <span>{googleNotice}</span>
                          </div>
                        )}

                        {/* Google OAuth Button */}
                        <motion.button
                          onClick={handleGoogleSignIn}
                          disabled={googleLoading}
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.99 }}
                          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.09] border border-white/15 rounded-xl text-gray-200 font-medium text-sm transition-all duration-200 disabled:opacity-50 cursor-pointer"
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
                        </motion.button>
                      </>
                    ) : (
                      <div className="p-3 bg-white/[0.04] border border-white/10 rounded-xl text-center text-xs text-stone-300 leading-relaxed">
                        <p className="font-semibold text-amber-300 mb-0.5">⚡ Instant Passwordless Sign-In Active</p>
                        <p className="text-[11px] text-stone-400">
                          Sign in with your Mobile Number (+91) or Email via{' '}
                          <button
                            type="button"
                            onClick={() => {
                              if (!otpIdentifier && email) setOtpIdentifier(email)
                              setLoginMethod('otp')
                              setError('')
                            }}
                            className="text-emerald-300 underline font-semibold hover:text-emerald-200 cursor-pointer"
                          >
                            SMS / WhatsApp / Email OTP
                          </button>{' '}
                          or use{' '}
                          <button
                            type="button"
                            onClick={() => {
                              setForgotIdentifier(email)
                              changeMode('forgot-step1', 1)
                            }}
                            className="text-fuchsia-400 underline font-semibold hover:text-pink-300 cursor-pointer"
                          >
                            Forgot password
                          </button>.
                        </p>
                      </div>
                    )}

                    <div className="mt-6 text-center text-xs text-gray-400">
                      Don&apos;t have an account?{' '}
                      <Link href="/register" className="text-fuchsia-400 font-semibold hover:text-pink-300 transition-colors">
                        Create an account
                      </Link>
                    </div>
                  </motion.div>
                )}

                {/* ========================================================================= */}
                {/* MODE 2: FORGOT PASSWORD STEP 1 (Identifier Request)                       */}
                {/* ========================================================================= */}
                {mode === 'forgot-step1' && (
                  <motion.div
                    key="forgot-step1"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="relative z-10"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        onClick={() => changeMode('login', -1)}
                        className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors font-medium cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
                      </button>
                      <span className="px-2.5 py-0.5 rounded-full bg-fuchsia-500/20 text-fuchsia-300 text-[11px] font-semibold border border-fuchsia-500/30">
                        Step 1 of 2
                      </span>
                    </div>

                    <div className="text-center mb-6">
                      <div className="w-14 h-14 rounded-2xl bg-fuchsia-500/15 border border-fuchsia-500/30 text-fuchsia-400 flex items-center justify-center mx-auto mb-3 shadow-inner">
                        <KeyRound className="w-7 h-7" />
                      </div>
                      <h2 className="text-lg font-bold text-white">Reset Your Password</h2>
                      <p className="text-xs text-gray-400 mt-1 max-w-xs mx-auto">
                        Enter your registered email address or mobile number to receive a secure 6-digit OTP.
                      </p>
                    </div>

                    {forgotError && (
                      <motion.div 
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 mb-4 rounded-xl bg-red-500/15 border border-red-500/35 text-red-200 text-xs flex items-center gap-2 animate-shake"
                      >
                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        <span>{forgotError}</span>
                      </motion.div>
                    )}

                    <form onSubmit={handleRequestOtp} className="space-y-4">
                      <motion.div custom={0} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                          Email or Mobile Number
                        </label>
                        <div className="relative group">
                          <input
                            type="text"
                            required
                            value={forgotIdentifier}
                            onChange={e => setForgotIdentifier(e.target.value)}
                            autoComplete="username"
                            autoCapitalize="none"
                            autoCorrect="off"
                            spellCheck="false"
                            placeholder="Registered email or mobile"
                            className="w-full pl-10 pr-4 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200 cursor-text"
                          />
                          {forgotIdentifier.includes('@') ? (
                            <Mail className="w-4 h-4 text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                          ) : (
                            <Phone className="w-4 h-4 text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                          )}
                        </div>
                      </motion.div>

                      <motion.div custom={1} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <motion.button
                          type="submit"
                          disabled={forgotLoading}
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.985 }}
                          className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/35 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-2 relative overflow-hidden cursor-pointer"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-button-sheen pointer-events-none" />
                          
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
                        </motion.button>
                      </motion.div>
                    </form>
                  </motion.div>
                )}

                {/* ========================================================================= */}
                {/* MODE 3: FORGOT PASSWORD STEP 2 (Verify OTP & Set New Password)            */}
                {/* ========================================================================= */}
                {mode === 'forgot-step2' && (
                  <motion.div
                    key="forgot-step2"
                    custom={slideDirection}
                    variants={slideVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="relative z-10"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        onClick={() => changeMode('forgot-step1', -1)}
                        className="text-xs text-gray-400 hover:text-white flex items-center gap-1.5 transition-colors font-medium cursor-pointer"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" /> Change Destination
                      </button>
                      <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[11px] font-semibold border border-amber-500/30">
                        Step 2 of 2
                      </span>
                    </div>

                    <div className="text-center mb-5">
                      <h2 className="text-lg font-bold text-white">Enter 6-Digit OTP</h2>
                      <p className="text-xs text-gray-400 mt-1">
                        {deliveryInfo?.message || `Code sent to ${maskedTarget}`}
                      </p>
                    </div>

                    {deliveryInfo?.isLiveDelivered ? (
                      <motion.div 
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 mb-4 rounded-xl bg-emerald-500/15 border border-emerald-500/35 text-emerald-200 text-xs flex items-center gap-2.5 shadow-inner"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                        <span>
                          {deliveryInfo.emailDelivered
                            ? `✓ Verification OTP sent to your email: ${maskedTarget}. Please check your inbox and spam folder.`
                            : deliveryInfo.smsDelivered
                            ? `✓ Verification OTP dispatched via SMS to: ${maskedTarget}.`
                            : `✓ Verification OTP dispatched to WhatsApp at: ${maskedTarget}.`}
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-3.5 mb-4 rounded-2xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-200 text-xs flex flex-col gap-2.5 shadow-inner"
                      >
                        <div className="flex items-start gap-2.5">
                          <MessageCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          <div className="flex-1">
                            <span className="font-semibold text-white">Instant WhatsApp Verification</span>
                            <p className="text-[11px] text-emerald-200/80 mt-0.5 leading-relaxed">
                              Get your verification code directly on WhatsApp from DRS TRADERS official customer support (+91 6374966736).
                            </p>
                          </div>
                        </div>
                        {deliveryInfo?.whatsappSupportUrl && (
                          <a
                            href={deliveryInfo.whatsappSupportUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center gap-2 w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition-colors shadow-md"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Verify via WhatsApp (+91 6374966736)</span>
                          </a>
                        )}
                      </motion.div>
                    )}

                    {forgotError && (
                      <motion.div 
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-3 mb-4 rounded-xl bg-red-500/15 border border-red-500/35 text-red-200 text-xs flex items-center gap-2 animate-shake"
                      >
                        <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                        <span>{forgotError}</span>
                      </motion.div>
                    )}

                    <form onSubmit={handleVerifyAndReset} className="space-y-4">
                      {/* 6 Digit OTP Inputs */}
                      <motion.div custom={0} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <label className="block text-xs font-semibold text-gray-300 mb-2.5 uppercase tracking-wider text-center">
                          Verification Code
                        </label>
                        <div className="flex justify-center gap-1.5 sm:gap-2" onPaste={handleOtpPaste}>
                          {otpDigits.map((digit, idx) => (
                            <input
                              key={idx}
                              ref={el => { otpInputRefs.current[idx] = el }}
                              type="text"
                              inputMode="numeric"
                              autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                              maxLength={1}
                              value={digit}
                              onChange={e => handleOtpChange(idx, e.target.value)}
                              onKeyDown={e => handleOtpKeyDown(idx, e)}
                              aria-label={`Verification digit ${idx + 1}`}
                              className={`flex-1 min-w-0 max-w-[46px] h-12 text-center text-base sm:text-lg font-bold rounded-xl text-white transition-all shadow-inner focus:outline-none focus:ring-2 focus:ring-fuchsia-500 cursor-text ${
                                digit 
                                  ? 'bg-fuchsia-500/20 border-fuchsia-500/60 shadow-fuchsia-500/20' 
                                  : 'bg-white/[0.05] border-white/20'
                              } ${isOtpComplete ? 'border-emerald-400/80 bg-emerald-500/10' : ''}`}
                            />
                          ))}
                        </div>
                        
                        {/* Resend Countdown */}
                        <div className="text-center mt-3">
                          {canResend ? (
                            <button
                              type="button"
                              disabled={forgotLoading}
                              onClick={() => handleRequestOtp()}
                              className="text-xs text-fuchsia-400 hover:text-pink-300 font-semibold transition-colors flex items-center gap-1 mx-auto cursor-pointer disabled:opacity-50"
                            >
                              <RefreshCw className={`w-3.5 h-3.5 ${forgotLoading ? 'animate-spin' : ''}`} />
                              <span>{forgotLoading ? 'Sending OTP...' : 'Resend OTP Code'}</span>
                            </button>
                          ) : (
                            <span className="text-xs text-gray-500 font-mono">
                              Resend code in {resendTimer}s
                            </span>
                          )}
                        </div>
                      </motion.div>

                      {/* New Password */}
                      <motion.div custom={1} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                          New Password
                        </label>
                        <div className="relative group">
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            value={newPassword}
                            onChange={e => setNewPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="At least 8 characters"
                            className="w-full pl-10 pr-12 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200 cursor-text"
                          />
                          <Lock className="w-4 h-4 text-gray-400 group-focus-within:text-fuchsia-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none" />
                          <button
                            type="button"
                            onClick={() => setShowNewPassword(!showNewPassword)}
                            aria-label={showNewPassword ? 'Hide password' : 'Show password'}
                            aria-pressed={showNewPassword}
                            className="icon-hit-target p-2 text-gray-400 hover:text-white transition-colors absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
                          >
                            {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>

                        {/* Password Strength Indicator */}
                        {newPassword && (
                          <div className="mt-2 flex items-center gap-2">
                            <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden flex gap-1">
                              {[1, 2, 3, 4].map(step => (
                                <motion.div 
                                  key={step} 
                                  layout
                                  className={`flex-1 h-full rounded-full transition-all duration-300 ${
                                    step <= strength.score ? strength.color : 'bg-transparent'
                                  }`} 
                                />
                              ))}
                            </div>
                            <span className="text-[10px] uppercase font-bold text-gray-300">
                              {strength.text}
                            </span>
                          </div>
                        )}
                      </motion.div>

                      {/* Confirm Password */}
                      <motion.div custom={2} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <label className="block text-xs font-semibold text-gray-300 mb-1.5 uppercase tracking-wider">
                          Confirm New Password
                        </label>
                        <div className="relative group">
                          <input
                            type={showNewPassword ? 'text' : 'password'}
                            required
                            value={confirmPassword}
                            onChange={e => setConfirmPassword(e.target.value)}
                            autoComplete="new-password"
                            placeholder="Re-type your password"
                            className="w-full pl-10 pr-4 py-3 bg-white/[0.05] hover:bg-white/[0.08] focus:bg-white/[0.09] border border-white/10 rounded-xl text-white placeholder-gray-500 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 focus:border-fuchsia-500 transition-all duration-200 cursor-text"
                          />
                          <ShieldCheck className={`w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors pointer-events-none ${
                            confirmPassword && confirmPassword === newPassword ? 'text-emerald-400' : 'text-gray-400'
                          }`} />
                        </div>
                      </motion.div>

                      {/* Submit CTA */}
                      <motion.div custom={3} variants={itemStaggerVariants} initial="hidden" animate="visible">
                        <motion.button
                          type="submit"
                          disabled={resetLoading}
                          whileHover={{ scale: 1.015 }}
                          whileTap={{ scale: 0.985 }}
                          className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/35 transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50 mt-6 relative overflow-hidden cursor-pointer"
                        >
                          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-button-sheen pointer-events-none" />

                          {resetLoading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Updating Password...</span>
                            </>
                          ) : (
                            <>
                              <span>Verify OTP & Save New Password</span>
                              <Check className="w-4 h-4" />
                            </>
                          )}
                        </motion.button>
                      </motion.div>
                    </form>
                  </motion.div>
                )}

                {/* ========================================================================= */}
                {/* MODE 4: FORGOT PASSWORD SUCCESS SCREEN                                    */}
                {/* ========================================================================= */}
                {mode === 'forgot-success' && (
                  <motion.div
                    key="forgot-success"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={smoothSpring}
                    className="text-center py-6 relative z-10"
                  >
                    <motion.div 
                      className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-4 shadow-xl shadow-emerald-500/25"
                      initial={{ scale: 0 }}
                      animate={{ scale: [0, 1.25, 1] }}
                      transition={{ duration: 0.55, ease: 'easeOut' }}
                    >
                      <CheckCircle2 className="w-8 h-8" />
                    </motion.div>
                    
                    <h2 className="text-xl font-bold text-white mb-2">Password Reset Successful!</h2>
                    <p className="text-xs text-gray-300 max-w-xs mx-auto mb-6 leading-relaxed">
                      Your password has been securely updated. You can now log into your DRS TRADERS account with your new credentials.
                    </p>
                    
                    <motion.button
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => changeMode('login', -1)}
                      className="w-full py-3.5 px-4 saree-gradient hover:opacity-95 text-white font-bold rounded-xl shadow-lg shadow-fuchsia-600/35 transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Sign In Now</span>
                      <Zap className="w-4 h-4 text-amber-300" />
                    </motion.button>
                  </motion.div>
                )}

              </AnimatePresence>

            </motion.div>
          </div>
        </motion.div>
      </main>

      <Footer />
    </>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6]">
          <div className="w-8 h-8 border-2 border-amber-500 border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  )
}
