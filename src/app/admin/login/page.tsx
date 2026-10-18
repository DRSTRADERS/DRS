'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Loader2, Lock, Mail, Eye, EyeOff, ArrowLeft, ShieldCheck } from 'lucide-react'

export default function AdminLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    const result = await signIn('credentials', { 
      email: email.trim(), 
      password, 
      redirect: false 
    })
    if (result?.error) {
      setError('Invalid admin credentials. Please verify your email/phone and password.')
      setLoading(false)
    } else {
      router.push('/admin')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen bg-[#0C0817] flex items-center justify-center px-4 relative overflow-hidden">
      {/* Ambient background glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-purple-900/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        <div className="bg-stone-900/80 backdrop-blur-2xl border border-stone-800 rounded-3xl p-8 sm:p-10 shadow-2xl">
          {/* Header & Logo */}
          <div className="text-center mb-8">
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
                Admin Control Portal
              </p>
            </div>
            <p className="text-stone-400 text-xs mt-1">
              Authorized management access for store administration
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                Email or Mobile Number
              </label>
              <div className="relative">
                <input 
                  type="text" 
                  placeholder="admin@drstraders.com or 6374966736" 
                  value={email} 
                  onChange={e => setEmail(e.target.value)} 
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
              <label className="block text-xs font-medium text-stone-300 uppercase tracking-wider mb-2">
                Password
              </label>
              <div className="relative">
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  placeholder="••••••••" 
                  value={password} 
                  onChange={e => setPassword(e.target.value)} 
                  required 
                  className="w-full pl-10 pr-10 py-3 bg-stone-950/70 border border-stone-800 rounded-xl text-white placeholder-stone-500 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/50 focus:border-amber-500 transition-all" 
                />
                <Lock className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="p-1 text-stone-400 hover:text-white transition-colors absolute right-3 top-1/2 -translate-y-1/2"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {error && (
              <div className="p-3 bg-red-950/40 border border-red-900/60 rounded-xl text-xs text-red-300 font-medium text-center">
                {error}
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
