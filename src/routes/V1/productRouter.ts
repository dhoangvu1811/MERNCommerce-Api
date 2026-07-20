/**
 * Product Router
 * Định nghĩa các routes cho products
 */

import type { Router } from 'express'
import express from 'express'
import { productController } from '~/controllers/productController.js'
import { productValidation } from '~/validations/productValidation.js'
import { multerUploadMiddleware } from '~/middlewares/multerUploadMiddleware.js'
import { authMiddleware } from '~/middlewares/authMiddleware.js'

import { PERMISSIONS } from '~/constants/rbac.js'

const RouterInstance: Router = express.Router()

// Public routes - không cần xác thực (cho khách hàng xem sản phẩm)
// Support both ID (legacy) and slug-based routing
RouterInstance.get('/details/:identifier', productController.getDetails)
RouterInstance.get('/getAll', productController.getProducts)
RouterInstance.get(
  '/similar/:id',
  (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate')
    res.setHeader('Pragma', 'no-cache')
    res.setHeader('Expires', '0')
    next()
  },
  authMiddleware.verifyOptionalToken,
  productController.getSimilarProducts
)

// Protected routes - requires manage_products permission
RouterInstance.use(authMiddleware.verifyToken, authMiddleware.requirePermission(PERMISSIONS.MANAGE_PRODUCTS))

// Admin-only routes - quản lý sản phẩm
RouterInstance.post('/create', productValidation.createNew, productController.createNew)

RouterInstance.put('/update/:id', productValidation.update, productController.update)

RouterInstance.delete('/delete/:id', productValidation.deleteProduct, productController.deleteProduct)

RouterInstance.post('/deleteSelected', productValidation.deleteSelected, productController.deleteSelectedProducts)

// Upload ảnh sản phẩm lên Cloudinary
RouterInstance.post('/upload-image', multerUploadMiddleware.upload.single('image'), productController.uploadImage)

export const productRoute = RouterInstance
