import { useMutation } from '@tanstack/react-query'
import { downloadFile } from '@/lib/download'
import { formatDate } from '@/lib/format'
import { ApiError } from '@/lib/http'
import { toast } from '@/lib/toast'
import type { SheetColumn } from '@/lib/xlsx'

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'

interface ExcelExportOptions<T> {
  /** Phần đầu tên file, ví dụ "don-hang" thành don-hang-31-12-2026.xlsx. */
  fileName: string
  sheetName: string
  columns: SheetColumn<T>[]
}

/** Xuất danh sách ra Excel. Gọi `mutate` với hàm tải dữ liệu cần xuất. */
export function useExcelExport<T>({ fileName, sheetName, columns }: ExcelExportOptions<T>) {
  return useMutation({
    mutationFn: async (load: () => Promise<T[]>) => {
      // Phần tạo file chỉ tải khi có người bấm xuất.
      const [rows, { buildXlsx }] = await Promise.all([load(), import('@/lib/xlsx')])
      const today = formatDate(new Date().toISOString()).replaceAll('/', '-')
      downloadFile(`${fileName}-${today}.xlsx`, buildXlsx(sheetName, columns, rows), XLSX_TYPE)
      return rows.length
    },
    onSuccess: (count) => toast.success(`Đã xuất ${count} dòng ra file Excel`),
    onError: (error) => toast.error(error instanceof ApiError ? error.message : 'Không xuất được file, vui lòng thử lại'),
  })
}
