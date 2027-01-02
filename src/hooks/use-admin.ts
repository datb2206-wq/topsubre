import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/http'
import { queryKeys } from '@/lib/query'
import { toast } from '@/lib/toast'
import { adminService } from '@/services/admin'
import type { AdminOrderQuery } from '@/types'

const OVERVIEW_POLL_MS = 60_000
const PROGRESS_POLL_MS = 15_000

/** Một danh sách có phân trang. Đổi trang hay bộ lọc thì giữ dữ liệu cũ tới khi có dữ liệu mới. */
export function useAdminList<T, Query extends object>(name: string, load: (query: Query) => Promise<T>, query: Query) {
  return useQuery({ queryKey: queryKeys.admin(name, query), queryFn: () => load(query), placeholderData: keepPreviousData })
}

export function useAdminData<T>(name: string, load: () => Promise<T>) {
  return useQuery({ queryKey: queryKeys.admin(name), queryFn: load })
}

/** Số liệu chung và số việc đang chờ, tự cập nhật mỗi phút. */
export function useAdminOverview() {
  return useQuery({ queryKey: queryKeys.admin('overview'), queryFn: adminService.overview, refetchInterval: OVERVIEW_POLL_MS })
}

/** Đơn đang chạy thì tự cập nhật tiến độ. */
export function useAdminOrders(query: AdminOrderQuery) {
  return useQuery({
    queryKey: queryKeys.admin('orders', query),
    queryFn: () => adminService.orders(query),
    placeholderData: keepPreviousData,
    refetchInterval: ({ state }) => (state.data?.items.some((order) => order.status === 'running') ? PROGRESS_POLL_MS : false),
  })
}

export function useAdminUser(id: number) {
  return useQuery({ queryKey: queryKeys.admin('user', { id }), queryFn: () => adminService.user(id) })
}

export const useAdminCatalog = () => useAdminData('catalog', adminService.catalog)

export const useSuppliers = () => useAdminData('suppliers', adminService.suppliers)

/** Mọi dịch vụ bên một nguồn. */
export function useSupplierServices(supplierId: number) {
  return useQuery({ queryKey: queryKeys.admin('supplier-services', { supplierId }), queryFn: () => adminService.supplierServices(supplierId) })
}

export const usePaymentConfig = () => useAdminData('payment-config', adminService.paymentConfig)

/** Các lỗi gắn với ô nhập, để hiện ngay dưới ô đó. */
export const fieldErrorsOf = (error: unknown): Record<string, string> => (error instanceof ApiError ? error.fieldErrors : {})

/**
 * Một thao tác làm thay đổi dữ liệu. Sửa giá, số dư hay thông báo đều làm đổi cả trang của khách,
 * nên xong là mọi dữ liệu đang hiện được tải lại.
 */
export function useAdminMutation<Input = void, Result = unknown>(send: (input: Input) => Promise<Result>, message: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: send,
    onSuccess: () => {
      toast.success(message)
      void queryClient.invalidateQueries()
    },
    onError: (error) => {
      if (Object.keys(fieldErrorsOf(error)).length === 0) toast.error(error.message)
    },
  })
}
