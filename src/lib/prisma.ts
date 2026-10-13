import { PrismaClient } from '@prisma/client'
import path from 'path'
import fs from 'fs'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function getDatabaseUrl(): string {
  if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
    const tmpDbPath = '/tmp/dev.db'

    const candidates = [
      path.join(process.cwd(), 'prisma', 'dev.db'),
      path.join(process.cwd(), 'dev.db'),
      path.join(__dirname, '..', '..', 'prisma', 'dev.db'),
      path.join(__dirname, '..', '..', '..', 'prisma', 'dev.db'),
      path.join('/var/task', 'prisma', 'dev.db'),
    ]

    let candidatePath = ''
    for (const candidate of candidates) {
      if (fs.existsSync(candidate)) {
        candidatePath = candidate
        break
      }
    }

    if (candidatePath) {
      const needsCopy =
        !fs.existsSync(tmpDbPath) ||
        (fs.existsSync(tmpDbPath) && fs.statSync(candidatePath).mtimeMs > fs.statSync(tmpDbPath).mtimeMs)

      if (needsCopy) {
        try {
          fs.copyFileSync(candidatePath, tmpDbPath)
          console.log(`Copied SQLite DB from ${candidatePath} to ${tmpDbPath}`)
        } catch (err) {
          console.error(`Failed copying SQLite DB from ${candidatePath}:`, err)
        }
      }
    }

    if (fs.existsSync(tmpDbPath)) {
      return `file:${tmpDbPath}`
    }
  }

  return process.env.DATABASE_URL || 'file:./dev.db'
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: getDatabaseUrl(),
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
