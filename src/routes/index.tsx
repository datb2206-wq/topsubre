import { createBrowserRouter } from 'react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { PageLoader } from '@/components/ui/Spinner'
import { paths } from '@/config/paths'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { adminRoutes } from './admin'
import { RequireAuth } from './RequireAuth'
import { RouteError } from './RouteError'

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    children: [
      {
        path: paths.home,
        lazy: async () => ({ Component: (await import('@/pages/dashboard/DashboardPage')).DashboardPage }),
      },
      {
        path: paths.services,
        lazy: async () => ({ Component: (await import('@/pages/services/ServicesPage')).ServicesPage }),
      },
      {
        path: paths.order(':platform', ':category'),
        lazy: async () => ({ Component: (await import('@/pages/order/OrderPage')).OrderPage }),
      },
      {
        path: paths.posts,
        lazy: async () => ({ Component: (await import('@/pages/posts/PostsPage')).PostsPage }),
      },
      {
        path: paths.post(':slug'),
        lazy: async () => ({ Component: (await import('@/pages/posts/PostPage')).PostPage }),
      },
      {
        path: paths.terms,
        lazy: async () => ({ Component: (await import('@/pages/terms/TermsPage')).TermsPage }),
      },
      {
        path: paths.apiDocs,
        lazy: async () => ({ Component: (await import('@/pages/api-docs/ApiDocsPage')).ApiDocsPage }),
      },
      {
        path: paths.apiReference,
        lazy: async () => ({ Component: (await import('@/pages/api-docs/ApiReferencePage')).ApiReferencePage }),
      },
      {
        element: <RequireAuth />,
        children: [
          {
            path: paths.deposit,
            lazy: async () => ({ Component: (await import('@/pages/deposit/DepositPage')).DepositPage }),
          },
          {
            path: paths.invoice(':code'),
            lazy: async () => ({ Component: (await import('@/pages/deposit/InvoicePage')).InvoicePage }),
          },
          {
            path: paths.orderHistory,
            lazy: async () => ({ Component: (await import('@/pages/history/OrderHistoryPage')).OrderHistoryPage }),
          },
          {
            path: paths.accountHistory,
            lazy: async () => ({ Component: (await import('@/pages/history/AccountHistoryPage')).AccountHistoryPage }),
          },
          {
            path: paths.account,
            lazy: async () => ({ Component: (await import('@/pages/account/AccountPage')).AccountPage }),
          },
        ],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    lazy: async () => ({ Component: (await import('@/pages/auth/AuthLayout')).AuthLayout }),
    children: [
      {
        path: paths.login,
        lazy: async () => ({ Component: (await import('@/pages/auth/LoginPage')).LoginPage }),
      },
      {
        path: paths.register,
        lazy: async () => ({ Component: (await import('@/pages/auth/RegisterPage')).RegisterPage }),
      },
      {
        path: paths.forgotPassword,
        lazy: async () => ({ Component: (await import('@/pages/auth/ForgotPasswordPage')).ForgotPasswordPage }),
      },
    ],
  },
  {
    errorElement: <RouteError />,
    HydrateFallback: PageLoader,
    lazy: async () => ({ Component: (await import('@/components/layout/AdminLayout')).AdminLayout }),
    children: adminRoutes,
  },
])
