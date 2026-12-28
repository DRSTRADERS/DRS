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

const globalForBasePrisma = globalThis as unknown as {
  basePrisma: PrismaClient | undefined
}

const resolvedUrl = getOptimizedDatabaseUrl()

const basePrisma =
  globalForBasePrisma.basePrisma ??
  new PrismaClient({
    ...(resolvedUrl ? { datasources: { db: { url: resolvedUrl } } } : {}),
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  })

globalForBasePrisma.basePrisma = basePrisma

let inFlightQueries = 0
let disconnectingPromise: Promise<void> | null = null

function isTransientDbConnectionError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const anyErr = err as { name?: string; code?: string; message?: string }
  const msg = String(anyErr.message || '')
  const code = String(anyErr.code || '')
  const name = String(anyErr.name || '')
  return (
    name === 'PrismaClientInitializationError' ||
    code === 'P1001' ||
    code === 'P1002' ||
    code === 'P1017' ||
    code === 'P2024' ||
    /too many (?:database )?connections|connection.*closed|ECONNRESET|ETIMEDOUT|Connection pool/i.test(msg)
  )
}

export async function releaseIdlePrisma() {
  if (!process.env.VERCEL || inFlightQueries > 0) return
  if (!disconnectingPromise) {
    disconnectingPromise = basePrisma
      .$disconnect()
      .catch(() => {})
      .finally(() => {
        disconnectingPromise = null
      })
  }
  await disconnectingPromise
}

function createExtendedPrisma() {
  return basePrisma.$extends({
    query: {
      $allModels: {
        async $allOperations({ args, query }) {
          for (let attempt = 1; attempt <= 5; attempt++) {
            if (disconnectingPromise) {
              await disconnectingPromise
            }
            inFlightQueries++
            let shouldRetry = false
            try {
              return await query(args)
            } catch (err) {
              if (!isTransientDbConnectionError(err) || attempt === 5) {
                throw err
              }
              shouldRetry = true
            } finally {
              inFlightQueries = Math.max(0, inFlightQueries - 1)
            }
            if (shouldRetry) {
              const backoffMs = Math.min(1000, 150 * attempt + Math.floor(Math.random() * 120))
              await new Promise((r) => setTimeout(r, backoffMs))
            }
          }
        },
      },
    },
  })
}

type ExtendedPrismaClient = ReturnType<typeof createExtendedPrisma>

const globalForPrisma = globalThis as unknown as {
  prisma: ExtendedPrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? createExtendedPrisma()

globalForPrisma.prisma = prisma
