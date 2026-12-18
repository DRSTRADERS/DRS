import NextAuth from 'next-auth'
import { authOptions, getDynamicAuthOptions } from '@/lib/auth'
import { releaseIdlePrisma } from '@/lib/prisma'
import { NextRequest } from 'next/server'

const JWT_ONLY_AUTH_SUFFIXES = ['/session', '/csrf', '/signout', '/_log']

async function authHandler(req: NextRequest, ctx: any) {
  const pathname = req.nextUrl?.pathname || ''
  const isJwtOnlyEndpoint =
    req.method === 'GET' && JWT_ONLY_AUTH_SUFFIXES.some((suffix) => pathname.endsWith(suffix))

  if (isJwtOnlyEndpoint || pathname.endsWith('/_log')) {
    return (NextAuth as any)(req, ctx, authOptions)
  }

  try {
    const dynamicOptions = await getDynamicAuthOptions()
    return await (NextAuth as any)(req, ctx, dynamicOptions)
  } finally {
    await releaseIdlePrisma()
  }
}

export { authHandler as GET, authHandler as POST }
