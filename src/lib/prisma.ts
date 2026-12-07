import { PrismaClient } from '@prisma/client'
import dns from 'dns'

try {
  dns.setDefaultResultOrder?.('ipv4first')
} catch {}

function getOptimizedDatabaseUrl(): string | undefined {
  const rawUrl = process.env.DATABASE_URL
  if (!rawUrl || !/^postgres(ql)?:\/\//i.test(rawUrl)) return rawUrl

  try {
    const parsed = new URL(rawUrl)
    if (!parsed.searchParams.has('connection_limit')) {
      parsed.searchParams.set('connection_limit', '1')
    }
    if (!parsed.searchParams.has('pool_timeout')) {
      parsed.searchParams.set('pool_timeout', '15')
    }
    return parsed.toString()
  } catch {
    return rawUrl
  }
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

const resolvedUrl = getOptimizedDatabaseUrl()

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

globalForPrisma.prisma = prisma
