'use client'

import { useState, useEffect } from 'react'
import { signIn, getProviders } from 'next-auth/react'
import { useRouter } from 'next/navigation'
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
  User,
  Mail, 
  Lock, 
  Eye, 
  EyeOff, 
  ArrowLeft, 
  CheckCircle2, 
  Sparkles,
  ShieldCheck,
  Truck,
  Shield,
  ArrowRight,
  Phone,
  ShoppingBag,
  Smartphone
} from 'lucide-react'

const smoothSpring = {
  type: 'spring',
  stiffness: 340,
  damping: 30,
}

export default function RegisterPage() {
  const router = useRouter()
  
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [isGoogleConfigured, setIsGoogleConfigured] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  useEffect(() => {
    getProviders()
      .then((provs) => setIsGoogleConfigured(Boolean(provs?.google)))
      .catch(() => setIsGoogleConfigured(false))
  }, [])

  // Password strength meter
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { score: 0, text: '', color: 'bg-stone-700' }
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

  const strength = getPasswordStrength(password)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Failed to create account')
      }

      // Automatically sign in upon registration
      const loginRes = await signIn('credentials', {
        redirect: false,
        email,
        password,
      })

      if (loginRes?.error) {
        router.push('/login')
      } else {
        router.push('/')
        router.refresh()
      }
    } catch (err: any) {
      setError(err.message || 'Registration failed')
      setLoading(false)
    }
  }

  return (
    <>
      <Header />
      <main className="min-h-screen relative flex items-center justify-center py-16 px-4 overflow-hidden bg-[#07030e] text-white">
        
        {/* Ambient 3D Glowing Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-[480px] h-[480px] bg-purple-600/15 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] bg-fuchsia-600/15 rounded-full blur-[130px]" />
          <div className="absolute top-2/3 left-1/3 w-[360px] h-[360px] bg-amber-500/10 rounded-full blur-[100px]" />
          
          {/* Subtle 3D Floor Grid */}
          <div 
            className="absolute bottom-0 left-0 right-0 h-[400px] opacity-25"
            style={{
              backgroundImage: 'linear-gradient(to right, rgba(217, 70, 239, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(217, 70, 239, 0.25) 1px, transparent 1px)',
              backgroundSize: '48px 48px',
              transform: 'perspective(550px) rotateX(74deg)',
              transformOrigin: 'bottom center',
              maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 85%)',
              WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, rgba(0,0,0,0) 85%)',
            }}
          />
        </div>

        {/* Floating Benefit Satellite Pills (Desktop) */}
        <div className="hidden xl:block absolute inset-0 max-w-6xl mx-auto pointer-events-none z-10">
          <div className="absolute top-36 left-4 animate-float">
            <div className="px-4 py-2.5 rounded-2xl bg-[#110924]/85 border border-fuchsia-500/30 text-white shadow-xl shadow-fuchsia-950/50 backdrop-blur-xl flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl saree-gradient flex items-center justify-center text-white text-xs shadow-md">
                <ShoppingBag className="w-4 h-4 text-white" />
              </span>
              <div>
                <p className="text-xs font-bold text-white leading-tight">Heritage Silk Sarees</p>
                <p className="text-[10px] text-fuchsia-300">Kanchipuram • Banarasi</p>
              </div>
            </div>
          </div>

          <div className="absolute top-32 right-6 animate-float" style={{ animationDelay: '1.5s' }}>
            <div className="px-4 py-2.5 rounded-2xl bg-[#190a22]/85 border border-amber-400/35 text-white shadow-xl shadow-amber-950/50 backdrop-blur-xl flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl gold-gradient flex items-center justify-center text-stone-950 text-xs shadow-md">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-white leading-tight">Kubera Pattu &amp; Cotton</p>
                <p className="text-[10px] text-amber-200">Linen Cotton • Pure Silk</p>
              </div>
            </div>
          </div>

          <div className="absolute bottom-28 left-8 animate-float" style={{ animationDelay: '2.5s' }}>
            <div className="px-3.5 py-2 rounded-2xl bg-[#140f2b]/85 border border-amber-500/30 text-white shadow-xl shadow-amber-950/40 backdrop-blur-xl flex items-center gap-2">
              <Shield className="w-4 h-4 text-amber-400" />
              <span className="text-[11px] font-semibold text-stone-200">Instant UPI & COD Accepted</span>
            </div>
          </div>

          <div className="absolute bottom-32 right-8 animate-float" style={{ animationDelay: '3.5s' }}>
            <div className="px-3.5 py-2 rounded-2xl bg-[#10142b]/85 border border-indigo-500/30 text-white shadow-xl shadow-indigo-950/40 backdrop-blur-xl flex items-center gap-2">
              <Truck className="w-4 h-4 text-indigo-400" />
              <span className="text-[11px] font-semibold text-stone-200">Tracked Pan-India Delivery</span>
            </div>
          </div>
        </div>

        {/* Central Register Card Shell */}
        <motion.div
          initial={{ opacity: 0, y: 25, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-20 w-full max-w-[460px]"
        >
          <div className="relative rounded-[28px] p-[1.5px] bg-gradient-to-b from-fuchsia-500/40 via-amber-400/25 to-indigo-500/30 shadow-[0_15px_60px_-15px_rgba(0,0,0,0.8),0_0_50px_-10px_rgba(217,70,239,0.3)]">
            
            <div className="relative rounded-[26px] bg-[#0c071dee] backdrop-blur-2xl p-5 sm:p-8 text-white overflow-hidden border border-white/10">
              
              {/* Corner Ambient Radial Shimmers */}
              <div className="absolute -top-16 -right-16 w-48 h-48 bg-fuchsia-500/20 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-amber-500/15 rounded-full blur-3xl pointer-events-none" />

              {/* Header with Official Logo */}
              <div className="text-center mb-6 relative z-10">
                <Link href="/" className="inline-flex items-center justify-center mb-3 group">
                  <div className="w-20 h-20 rounded-2xl overflow-hidden shadow-xl shadow-fuchsia-600/30 ring-2 ring-amber-400/60 relative bg-white flex items-center justify-center p-1.5 group-hover:scale-105 transition-transform">
                    <img 
                      src="/logo.jpg" 
                      alt="DRS TRADERS" 
                      className="w-full h-full object-contain rounded-xl" 
                    />
                  </div>
                </Link>

                <h1 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-pink-100 to-amber-200 bg-clip-text text-transparent">
                  Create Your Account
                </h1>
                <p className="text-stone-300 text-xs mt-1">
                  Join DRS TRADERS for instant tracking, wishlist & exclusive offers
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-4 p-3 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Registration Form */}
              <form onSubmit={handleSubmit} className="space-y-3.5 relative z-10">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-300 mb-1 block">
                    Full Name *
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      placeholder="e.g. Priya Sharma"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-400 text-white placeholder-stone-500 text-base sm:text-sm font-medium transition-all"
                    />
                    <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-300 mb-1 block">
                    Email Address *
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      autoComplete="email"
                      autoCapitalize="none"
                      autoCorrect="off"
                      spellCheck="false"
                      placeholder="name@example.com"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-400 text-white placeholder-stone-500 text-base sm:text-sm font-medium transition-all"
                    />
                    <Mail className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-300 mb-1 block">
                    Phone / Mobile Number (For Order WhatsApp Alerts)
                  </label>
                  <div className="relative">
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                      inputMode="tel"
                      placeholder="e.g. 9876543210"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-400 text-white placeholder-stone-500 text-base sm:text-sm font-medium transition-all font-mono"
                    />
                    <Phone className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-stone-300 mb-1 block">
                    Password *
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="new-password"
                      placeholder="Minimum 8 characters"
                      className="w-full pl-10 pr-12 py-2.5 rounded-xl bg-white/5 border border-white/15 focus:bg-white/10 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/30 focus:border-fuchsia-400 text-white placeholder-stone-500 text-base sm:text-sm font-medium transition-all"
                    />
                    <Lock className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="icon-hit-target p-2 text-stone-400 hover:text-white transition-colors absolute right-2 top-1/2 -translate-y-1/2"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      aria-pressed={showPassword}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex items-center justify-between text-[10px] text-stone-400 mb-1">
                        <span>Security: {strength.text}</span>
                        <span>{strength.score}/4</span>
                      </div>
                      <div className="grid grid-cols-4 gap-1.5 h-1">
                        {[1, 2, 3, 4].map((step) => (
                          <div
                            key={step}
                            className={`rounded-full transition-all ${
                              step <= strength.score ? strength.color : 'bg-stone-800'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full mt-4 py-3.5 px-4 rounded-xl saree-gradient text-white font-bold text-xs sm:text-sm shadow-xl shadow-fuchsia-600/30 hover:shadow-fuchsia-600/45 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Creating Account...</span>
                    </>
                  ) : (
                    <>
                      <span>Complete Registration</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* Quick Alternatives: Google OAuth & Passwordless OTP */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-[11px] uppercase tracking-wider">
                  <span className="px-3 bg-[#0C0817] text-stone-400 font-medium">
                    Or Quick Join
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                {isGoogleConfigured && (
                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={() => {
                      setGoogleLoading(true)
                      signIn('google', { callbackUrl: '/' })
                    }}
                    className="w-full flex items-center justify-center gap-3 px-4 py-2.5 bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 rounded-xl text-stone-200 font-semibold text-xs sm:text-sm transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {googleLoading ? (
                      <Loader2 className="w-4 h-4 animate-spin text-stone-300" />
                    ) : (
                      <svg className="w-4 h-4" viewBox="0 0 24 24">
                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                      </svg>
                    )}
                    <span>{googleLoading ? 'Connecting to Google...' : 'Continue with Google'}</span>
                  </button>
                )}

                <Link
                  href="/login?method=otp"
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-400/30 rounded-xl text-emerald-200 font-semibold text-xs transition-all"
                >
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Join / Sign In Instantly with SMS or WhatsApp OTP</span>
                </Link>
              </div>

              {/* Already Have Account */}
              <div className="mt-6 pt-5 border-t border-white/10 text-center text-xs text-stone-400">
                Already registered?{' '}
                <Link
                  href="/login"
                  className="font-bold text-amber-300 hover:text-amber-200 transition-colors underline ml-1"
                >
                  Sign In to Your Account
                </Link>
              </div>

              <div className="mt-3 text-center">
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 text-[11px] text-stone-500 hover:text-stone-300 transition-colors"
                >
                  <ArrowLeft className="w-3 h-3" /> Return to Customer Storefront
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </main>
      <Footer />
    </>
  )
}
