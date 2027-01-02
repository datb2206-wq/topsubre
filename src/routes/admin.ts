import type { RouteObject } from 'react-router'
import { adminPaths } from '@/config/paths'
import { NotFoundPage } from '@/pages/NotFoundPage'

/** Các trang của khu quản trị. Khách thường không tải phần này. */
export const adminRoutes: RouteObject[] = [
  {
    path: adminPaths.overview,
    lazy: async () => ({ Component: (await import('@/pages/admin/overview/OverviewPage')).OverviewPage }),
  },
  {
    path: adminPaths.orders,
    lazy: async () => ({ Component: (await import('@/pages/admin/orders/OrdersPage')).OrdersPage }),
  },
  {
    path: adminPaths.users,
    lazy: async () => ({ Component: (await import('@/pages/admin/users/UsersPage')).UsersPage }),
  },
  {
    path: adminPaths.user(':id'),
    lazy: async () => ({ Component: (await import('@/pages/admin/users/UserPage')).UserPage }),
  },
  {
    path: adminPaths.deposits,
    lazy: async () => ({ Component: (await import('@/pages/admin/money/DepositsPage')).DepositsPage }),
  },
  {
    path: adminPaths.transactions,
    lazy: async () => ({ Component: (await import('@/pages/admin/money/TransactionsPage')).TransactionsPage }),
  },
  {
    path: adminPaths.services,
    lazy: async () => ({ Component: (await import('@/pages/admin/services/ServicesPage')).ServicesPage }),
  },
  {
    path: adminPaths.categories,
    lazy: async () => ({ Component: (await import('@/pages/admin/categories/CategoriesPage')).CategoriesPage }),
  },
  {
    path: adminPaths.suppliers,
    lazy: async () => ({ Component: (await import('@/pages/admin/suppliers/SuppliersPage')).SuppliersPage }),
  },
  {
    path: adminPaths.payment,
    lazy: async () => ({ Component: (await import('@/pages/admin/payment/PaymentPage')).PaymentPage }),
  },
  {
    path: adminPaths.content,
    lazy: async () => ({ Component: (await import('@/pages/admin/content/ContentPage')).ContentPage }),
  },
  {
    path: adminPaths.security,
    lazy: async () => ({ Component: (await import('@/pages/admin/security/SecurityPage')).SecurityPage }),
  },
  {
    path: adminPaths.logs,
    lazy: async () => ({ Component: (await import('@/pages/admin/system/LogsPage')).LogsPage }),
  },
  {
    path: adminPaths.settings,
    lazy: async () => ({ Component: (await import('@/pages/admin/settings/SettingsPage')).SettingsPage }),
  },
  // Gõ sai đường dẫn thì vẫn ở trong khu quản trị.
  { path: `${adminPaths.overview}/*`, Component: NotFoundPage },
]
