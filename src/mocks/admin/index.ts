import type { Handler, Route } from '../core'
import { requireAdmin } from '../session'
import { catalogRoutes } from './catalog'
import { contentRoutes } from './content'
import { orderRoutes } from './orders'
import { overviewRoutes } from './overview'
import { paymentRoutes } from './payments'
import { supplierRoutes } from './suppliers'
import { systemRoutes } from './system'
import { userRoutes } from './users'

const adminOnly =
  (handler: Handler): Handler =>
  (request) => {
    requireAdmin()
    return handler(request)
  }

/** Các endpoint của khu quản trị, đều nằm sau /admin. Quyền được kiểm tra ở đây cho tất cả. */
export const adminRoutes: Route[] = [
  ...overviewRoutes,
  ...orderRoutes,
  ...catalogRoutes,
  ...supplierRoutes,
  ...userRoutes,
  ...paymentRoutes,
  ...contentRoutes,
  ...systemRoutes,
].map(([method, path, handler]) => [method, `/admin${path}`, adminOnly(handler)])
