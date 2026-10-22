import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'
import { getAuthSecret } from '@/lib/authSecret'

const authSecret = getAuthSecret()

// Malicious probe and vulnerability scanner path patterns to immediately block at edge
const BLOCKED_PROBE_PATTERNS = [
  /\/\.(env|git|svn|aws|htaccess|ds_store|vscode)/i,
  /\/(wp-admin|wp-login|phpmyadmin|pma|xmlrpc\.php|eval-stdin)/i,
  /\/(cgi-bin|actuator|config\.json|\.local)/i,
]

// Trusted origins for state-changing cross-origin requests
const TRUSTED_ORIGIN_PATTERNS = [
  /^https?:\/\/(www\.)?drstraders\.in$/i,
  /^https?:\/\/localhost(:\d+)?$/i,
  /^https?:\/\/127\.0\.0\.1(:\d+)?$/i,
  /^https?:\/\/.*\.vercel\.app$/i,
]

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname
    const method = req.method

    // 1. Probe & Attack Vector Blocker
    for (const pattern of BLOCKED_PROBE_PATTERNS) {
      if (pattern.test(pathname)) {
        return new NextResponse('Not Found', { status: 404 })
      }
    }

    // 2. Cross-Site Request Forgery (CSRF) Defense on API Mutations
    if (pathname.startsWith('/api/') && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      // Exempt cryptographically signed webhooks
      const isExempt = 
        pathname.startsWith('/api/whatsapp/webhook') ||
        pathname.startsWith('/api/payment/verify')

      if (!isExempt) {
        const origin = req.headers.get('origin')
        if (origin) {
          const isTrusted = TRUSTED_ORIGIN_PATTERNS.some(p => p.test(origin))
          if (!isTrusted) {
            console.warn(`[CSRF Alert] Blocked state-changing request from untrusted origin: ${origin} to ${pathname}`)
            return NextResponse.json({ error: 'Forbidden: Invalid request origin' }, { status: 403 })
          }
        }
      }
    }

    // 3. Admin Route Protection
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
      if (token?.role !== 'admin') {
        return NextResponse.redirect(new URL('/admin/login', req.url))
      }
    }

    return NextResponse.next()
  },
  {
    secret: authSecret,
    pages: {
      signIn: '/admin/login',
    },
    callbacks: {
      authorized: ({ token, req }) => {
        const pathname = req.nextUrl.pathname
        // Admin pages strictly require token.role === 'admin'
        if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
          return token?.role === 'admin'
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
