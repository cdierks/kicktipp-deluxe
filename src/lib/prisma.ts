import { PrismaClient } from '@/generated/prisma/client'
import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { serverEnv } from '@/lib/env'

function createPrismaClient() {
  const url = new URL(serverEnv.DATABASE_URL)
  const adapter = new PrismaMariaDb({
    host:     url.hostname,
    port:     url.port ? parseInt(url.port) : 3306,
    user:     decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    cachingRsaPublicKey: process.env.MYSQL_PUBLIC_KEY_PATH || undefined,
    database: url.pathname.slice(1),
  })
  return new PrismaClient({ adapter })
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}
