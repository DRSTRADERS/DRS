import { withAuth } from 'next-auth/middleware'
import { NextResponse } from 'next/server'

const authSecret = process.env.NEXTAUTH_SECRET || 'drs-traders-auth-secret-key-prod-2026-secure-32chars'

export default withAuth(
  function middleware(req) {
    const token = req.nextauth.token
    const pathname = req.nextUrl.pathname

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
        if (pathname === '/admin/login') return true
        if (pathname.startsWith('/admin')) {
          return token?.role === 'admin'
        }
        return true
      },
    },
  }
)

export const config = {
  matcher: ['/admin/:path*'],
}
