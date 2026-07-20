/**
 * Prisma Client Configuration - Prisma v7
 * Singleton pattern để quản lý kết nối PostgreSQL
 *
 * Prisma v7 requires either:
 * 1. accelerateUrl (for Prisma Accelerate)
 * 2. adapter (for direct database connection)
 */

import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient, Prisma } from '@prisma/client'
import { env } from './environment.js'

// Export Prisma types for use in models
export { Prisma }
export type { PrismaClient }

// Create PostgreSQL connection pool
const connectionString = env.DATABASE_URL

// Tạo singleton instance
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
  pool: Pool | undefined
}

// Create pool if not exists (for singleton pattern)
// max=3: đủ cho workload bình thường, tránh giữ quá nhiều connection trên Neon free.
// idleTimeoutMillis=30_000: đóng connection nhàn rỗi sau 30s → Neon có thể scale to zero.
// connectionTimeoutMillis=5_000: fail nhanh thay vì treo request.
const pool =
  globalForPrisma.pool ??
  new Pool({
    connectionString,
    max: 3,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000
  })

// Create Prisma adapter
const adapter = new PrismaPg(pool)

// Prisma v7: Use adapter for direct database connection
export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter })

globalForPrisma.prisma = prisma
globalForPrisma.pool = pool

/**
 * Kết nối tới PostgreSQL
 * Sử dụng khi cần explicit connection
 */
export const connectDB = async (): Promise<void> => {
  try {
    await prisma.$connect()
    console.log('✅ PostgreSQL connected successfully')
  } catch (error) {
    console.error('❌ PostgreSQL connection failed:', error)
    throw error
  }
}

/**
 * Đóng kết nối PostgreSQL
 * Dùng khi shutdown gracefully
 */
export const disconnectDB = async (): Promise<void> => {
  await prisma.$disconnect()
  await pool.end()
  console.log('PostgreSQL disconnected')
}

export default prisma
