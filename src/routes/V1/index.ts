/**
 * V1 API Routes Index
 * Aggregates all V1 routes
 */

import type { Request, Response, Router } from 'express'
import express from 'express'
import { StatusCodes } from 'http-status-codes'
import { categoryRouter } from './categoryRouter.js'
import { productRoute } from './productRouter.js'
import { userRoute } from './userRouter.js'
import { voucherRoute } from './voucherRouter.js'
import { orderRoute } from './orderRouter.js'
import { shippingAddressRouter } from './shippingAddressRouter.js'
import { cartRouter } from './cartRouter.js'
import { wishlistRouter } from './wishlistRouter.js'
import { reviewRouter } from './reviewRouter.js'
import { contactRouter } from './contactRouter.js'
import { notificationRouter } from './notificationRouter.js'
import { roleRoute } from './roleRouter.js'
import { permissionRoute } from './permissionRouter.js'
import { shippingRouter } from './shippingRouter.js'
import { paymentRouter } from './paymentRouter.js'
import { recommendationEventRouter } from './recommendationEventRouter.js'
import { aiChatRouter } from './aiChatRouter.js'
import { prisma } from '~/config/prisma.js'
import { authMiddleware } from '~/middlewares/authMiddleware.js'

const RouterInstance: Router = express.Router()

/* Check APIs V1/status — lightweight ping, không query DB.
 * Dùng cho Render healthCheckPath và UptimeRobot.
 */
RouterInstance.get('/status', (_req: Request, res: Response) => {
  res.status(StatusCodes.OK).json({ code: StatusCodes.OK, message: 'APIs V1 are ready to use.' })
})

/* Health check chi tiết với database ping — chỉ admin mới xem được.
 * KHÔNG dùng endpoint này cho Render health check hay uptime monitor,
 * vì mỗi lần gọi sẽ tạo thêm 1 round-trip đến Neon.
 */
RouterInstance.get(
  '/health',
  authMiddleware.verifyToken,
  authMiddleware.verifyAdmin,
  async (_req: Request, res: Response) => {
    try {
      await prisma.$queryRaw`SELECT 1`
      res.status(StatusCodes.OK).json({
        code: StatusCodes.OK,
        status: 'healthy',
        database: 'connected',
        timestamp: new Date().toISOString()
      })
    } catch {
      res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
        code: StatusCodes.SERVICE_UNAVAILABLE,
        status: 'unhealthy',
        database: 'disconnected',
        timestamp: new Date().toISOString()
      })
    }
  }
)

/* Category APIs */
RouterInstance.use('/categories', categoryRouter)

/* Product APIs */
RouterInstance.use('/products', productRoute)

/* Recommendation telemetry (public + optional auth) */
RouterInstance.use('/recommendation-events', recommendationEventRouter)

/* AI product chat — proxy tới n8n RAG */
RouterInstance.use('/ai-chat', aiChatRouter)

/* User APIs */
RouterInstance.use('/users', userRoute)

/* Voucher APIs */
RouterInstance.use('/vouchers', voucherRoute)

/* Order APIs */
RouterInstance.use('/orders', orderRoute)

/* Shipping Address APIs */
RouterInstance.use('/shipping-addresses', shippingAddressRouter)

/* Shipping APIs */
RouterInstance.use('/shipping', shippingRouter)

/* Cart APIs */
RouterInstance.use('/cart', cartRouter)

/* Wishlist APIs */
RouterInstance.use('/wishlist', wishlistRouter)

/* Reviews APIs */
RouterInstance.use('/reviews', reviewRouter)

/* Contact APIs */
RouterInstance.use('/contacts', contactRouter)

/* Notification APIs */
RouterInstance.use('/notifications', notificationRouter)

/* Payment APIs */
RouterInstance.use('/payments', paymentRouter)

/* Role APIs (Admin Only) */
RouterInstance.use('/roles', roleRoute)

/* Permission APIs (Admin Only) */
RouterInstance.use('/permissions', permissionRoute)

export const APIs_V1 = RouterInstance
