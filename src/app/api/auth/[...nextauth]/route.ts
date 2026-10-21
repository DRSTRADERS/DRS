import NextAuth from 'next-auth'
import { getDynamicAuthOptions } from '@/lib/auth'
import { NextRequest } from 'next/server'

async function authHandler(req: NextRequest, ctx: any) {
  const dynamicOptions = await getDynamicAuthOptions()
  return (NextAuth as any)(req, ctx, dynamicOptions)
}

export { authHandler as GET, authHandler as POST }
