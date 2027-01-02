import type { Supplier, SupplierInput, SupplierService } from '@/types'
import { fieldError, MockError, type MockRequest, type Route } from '../core'
import { extraSupplierServices, supplierSeeds } from '../data/suppliers'
import { findServer, servers, type SupplierRecord, suppliers } from '../db'
import { findById, logAdmin, nextId, removeItem } from './helpers'

const serversOf = (supplierId: number) => servers.filter((server) => server.supplierId === supplierId)

const toSupplier = ({ apiKey, ...supplier }: SupplierRecord): Supplier => ({
  ...supplier,
  apiKeyHint: apiKey.slice(-4),
  serverCount: serversOf(supplier.id).length,
})

function checkSupplier(input: SupplierInput) {
  if (input.name.trim() === '') throw fieldError('name', 'Vui lòng nhập tên nguồn')
  if (!/^https:\/\//.test(input.apiUrl) || !URL.canParse(input.apiUrl)) throw fieldError('apiUrl', 'Địa chỉ phải bắt đầu bằng https://')
}

/** Bản dùng thử không gọi ra ngoài, nên nguồn tự thêm luôn báo lỗi này. */
const NO_CONNECTION = 'Bản dùng thử không kết nối ra ngoài được'

function createSupplier({ body }: MockRequest): Supplier {
  const input = body as SupplierInput
  checkSupplier(input)
  if (input.apiKey.trim() === '') throw fieldError('apiKey', 'Vui lòng nhập API key')
  const supplier: SupplierRecord = { ...input, id: nextId(suppliers), balance: 0, lastError: NO_CONNECTION, checkedAt: new Date().toISOString() }
  suppliers.push(supplier)
  logAdmin(`Thêm nguồn ${supplier.name}`)
  return toSupplier(supplier)
}

function updateSupplier(request: MockRequest): Supplier {
  const supplier = findById(suppliers, request, 'nguồn')
  const input = request.body as SupplierInput
  checkSupplier(input)
  Object.assign(supplier, { ...input, apiKey: input.apiKey.trim() || supplier.apiKey })
  logAdmin(`Sửa nguồn ${supplier.name}`)
  return toSupplier(supplier)
}

function deleteSupplier(request: MockRequest) {
  const supplier = findById(suppliers, request, 'nguồn')
  const count = serversOf(supplier.id).length
  if (count > 0) throw new MockError(422, `Còn ${count} server đang lấy từ nguồn này, hãy chuyển sang nguồn khác trước`)
  removeItem(suppliers, supplier)
  logAdmin(`Xóa nguồn ${supplier.name}`)
  return null
}

function checkConnection(request: MockRequest): Supplier {
  const supplier = findById(suppliers, request, 'nguồn')
  supplier.checkedAt = new Date().toISOString()
  return toSupplier(supplier)
}

function listServices(request: MockRequest): SupplierService[] {
  const supplier = findById(suppliers, request, 'nguồn')
  if (supplier.lastError) throw new MockError(422, `Không lấy được dịch vụ: ${supplier.lastError}`)
  const used = serversOf(supplier.id).map((server): SupplierService => {
    const found = findServer(server.id)
    return {
      id: server.supplierServiceId,
      name: server.name,
      category: found ? `${found.platform.name} - ${found.category.name}` : '',
      cost: server.cost,
      min: server.min,
      max: server.max,
      hasRefill: server.warrantyDays > 0,
      serverId: server.id,
    }
  })
  const isSample = supplierSeeds.some((seed) => seed.id === supplier.id)
  const usedIds = new Set(used.map((service) => service.id))
  const unused = isSample ? extraSupplierServices.filter((service) => !usedIds.has(service.id)) : []
  return [...unused.map((service) => ({ ...service, serverId: null })), ...used]
}

export const supplierRoutes: Route[] = [
  ['GET', '/suppliers', () => suppliers.map(toSupplier)],
  ['POST', '/suppliers', createSupplier],
  ['POST', '/suppliers/:id', updateSupplier],
  ['POST', '/suppliers/:id/delete', deleteSupplier],
  ['POST', '/suppliers/:id/check', checkConnection],
  ['GET', '/suppliers/:id/services', listServices],
]
