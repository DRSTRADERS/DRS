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

// Build exact trusted origin allowlist (never trust arbitrary *.vercel.app apps)
const TRUSTED_EXACT_HOSTS = new Set<string>([
  'drstraders.in',
  'www.drstraders.in',
])
if (process.env.VERCEL_URL) {
  TRUSTED_EXACT_HOSTS.add(process.env.VERCEL_URL.toLowerCase())
}
if (process.env.NEXT_PUBLIC_APP_URL) {
  try {
    TRUSTED_EXACT_HOSTS.add(new URL(process.env.NEXT_PUBLIC_APP_URL).host.toLowerCase())
  } catch {}
}

function isTrustedOriginUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl)
    const host = parsed.host.toLowerCase()
    if (parsed.protocol === 'https:' && TRUSTED_EXACT_HOSTS.has(host)) {
      return true
    }
    if (
      process.env.NODE_ENV !== 'production' &&
      /^https?:$/.test(parsed.protocol) &&
      /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
    ) {
      return true
    }
    return false
  } catch {
    return false
  }
}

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
        const referer = req.headers.get('referer')
        if (origin) {
          if (!isTrustedOriginUrl(origin)) {
            console.warn(`[CSRF Alert] Blocked state-changing request from untrusted origin: ${origin} to ${pathname}`)
            return NextResponse.json({ error: 'Forbidden: Invalid request origin' }, { status: 403 })
          }
        } else if (referer && !isTrustedOriginUrl(referer)) {
          console.warn(`[CSRF Alert] Blocked state-changing request from untrusted referer: ${referer} to ${pathname}`)
          return NextResponse.json({ error: 'Forbidden: Invalid request referer' }, { status: 403 })
        }
      }
    }

    // 3. Admin & Worker Staff Route Protection
    if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
      const isStaff = token?.role === 'admin' || token?.role === 'worker'
      if (!isStaff) {
        return NextResponse.redirect(new URL('/admin/login', req.url))
      }
      if (
        token?.role !== 'admin' &&
        (pathname.startsWith('/admin/settings') || pathname.startsWith('/admin/workers'))
      ) {
        return NextResponse.redirect(new URL('/admin', req.url))
      }
      const requestHeaders = new Headers(req.headers)
      requestHeaders.set('x-admin-pathname', pathname)
      return NextResponse.next({ request: { headers: requestHeaders } })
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
        // Admin pages require token.role === 'admin' or 'worker' (further verified against live DB in layout)
        if (pathname.startsWith('/admin') && pathname !== '/admin/login') {
          return token?.role === 'admin' || token?.role === 'worker'
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/admin/:path*', '/api/:path*'],
}
