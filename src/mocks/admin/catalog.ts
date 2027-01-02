import { validateServer, validateSlug } from '@/lib/admin-rules'
import { adjustedRate } from '@/lib/pricing'
import type { AdminCatalog, BulkPriceInput, CategoryInput, MoveInput, PlatformInput, ServerInput, ServiceNote } from '@/types'
import { fieldError, MockError, type MockRequest, type Route } from '../core'
import { categories, config, platforms, servers } from '../db'
import { findById, logAdmin, moveItem, nextId, removeItem, requireValid } from './helpers'

const bySortOrder = (a: { sortOrder: number }, b: { sortOrder: number }) => a.sortOrder - b.sortOrder
const last = (items: Array<{ sortOrder: number }>) => Math.max(0, ...items.map(({ sortOrder }) => sortOrder)) + 1

const catalog = (): AdminCatalog => ({
  platforms: platforms.toSorted(bySortOrder),
  categories: categories.toSorted(bySortOrder),
  servers: servers.toSorted(bySortOrder),
  commonNotes: config.commonNotes,
})

const directionOf = ({ body }: MockRequest) => (body as MoveInput).direction

// --- Nền tảng ---

function checkPlatform(input: PlatformInput, id?: number) {
  if (input.name.trim() === '') throw fieldError('name', 'Vui lòng nhập tên nền tảng')
  const slugError = validateSlug(input.slug)
  if (slugError) throw fieldError('slug', slugError)
  if (platforms.some((item) => item.slug === input.slug && item.id !== id)) throw fieldError('slug', 'Đường dẫn này đã có nền tảng khác dùng')
}

function createPlatform({ body }: MockRequest) {
  const input = body as PlatformInput
  checkPlatform(input)
  const platform = { ...input, name: input.name.trim(), id: nextId(platforms), sortOrder: last(platforms) }
  platforms.push(platform)
  logAdmin(`Thêm nền tảng ${platform.name}`)
  return platform
}

function updatePlatform(request: MockRequest) {
  const platform = findById(platforms, request, 'nền tảng')
  const input = request.body as PlatformInput
  checkPlatform(input, platform.id)
  Object.assign(platform, { ...input, name: input.name.trim() })
  logAdmin(`Sửa nền tảng ${platform.name}`)
  return platform
}

function deletePlatform(request: MockRequest) {
  const platform = findById(platforms, request, 'nền tảng')
  if (categories.some((category) => category.platformId === platform.id)) throw new MockError(422, 'Hãy xóa hết danh mục bên trong trước')
  removeItem(platforms, platform)
  logAdmin(`Xóa nền tảng ${platform.name}`)
  return null
}

function movePlatform(request: MockRequest) {
  moveItem(platforms, findById(platforms, request, 'nền tảng'), directionOf(request))
  return null
}

// --- Danh mục ---

function checkCategory(input: CategoryInput, id?: number) {
  if (!platforms.some((platform) => platform.id === input.platformId)) throw fieldError('platformId', 'Vui lòng chọn nền tảng')
  if (input.name.trim() === '') throw fieldError('name', 'Vui lòng nhập tên danh mục')
  const slugError = validateSlug(input.slug)
  if (slugError) throw fieldError('slug', slugError)
  const isTaken = categories.some((item) => item.platformId === input.platformId && item.slug === input.slug && item.id !== id)
  if (isTaken) throw fieldError('slug', 'Nền tảng này đã có danh mục dùng đường dẫn đó')
}

const siblingsOf = (platformId: number) => categories.filter((category) => category.platformId === platformId)

function createCategory({ body }: MockRequest) {
  const input = body as CategoryInput
  checkCategory(input)
  const category = { ...input, name: input.name.trim(), id: nextId(categories), sortOrder: last(siblingsOf(input.platformId)) }
  categories.push(category)
  logAdmin(`Thêm danh mục ${category.name}`)
  return category
}

function updateCategory(request: MockRequest) {
  const category = findById(categories, request, 'danh mục')
  const input = request.body as CategoryInput
  checkCategory(input, category.id)
  // Chuyển sang nền tảng khác thì xếp cuối nền tảng đó.
  const sortOrder = input.platformId === category.platformId ? category.sortOrder : last(siblingsOf(input.platformId))
  Object.assign(category, { ...input, name: input.name.trim(), sortOrder })
  logAdmin(`Sửa danh mục ${category.name}`)
  return category
}

function deleteCategory(request: MockRequest) {
  const category = findById(categories, request, 'danh mục')
  if (servers.some((server) => server.categoryId === category.id)) throw new MockError(422, 'Hãy xóa hoặc chuyển hết server bên trong trước')
  removeItem(categories, category)
  logAdmin(`Xóa danh mục ${category.name}`)
  return null
}

function moveCategory(request: MockRequest) {
  const category = findById(categories, request, 'danh mục')
  moveItem(siblingsOf(category.platformId), category, directionOf(request))
  return null
}

function updateCommonNotes({ body }: MockRequest) {
  config.commonNotes = body as ServiceNote[]
  logAdmin('Sửa lưu ý chung của dịch vụ')
  return null
}

// --- Server ---

function checkServer(input: ServerInput, id?: number) {
  requireValid(validateServer(input))
  if (!categories.some((category) => category.id === input.categoryId)) throw fieldError('categoryId', 'Vui lòng chọn danh mục')
  if (servers.some((server) => server.code === input.code && server.id !== id)) throw fieldError('code', 'Mã này đã có server khác dùng')
}

const inCategory = (categoryId: number) => servers.filter((server) => server.categoryId === categoryId)

function createServer({ body }: MockRequest) {
  const input = body as ServerInput
  checkServer(input)
  const server = { ...input, id: nextId(servers), sortOrder: last(inCategory(input.categoryId)) }
  servers.push(server)
  logAdmin(`Thêm server ${server.id}, ${server.name}`)
  return server
}

function updateServer(request: MockRequest) {
  const server = findById(servers, request, 'server')
  const input = request.body as ServerInput
  checkServer(input, server.id)
  const sortOrder = input.categoryId === server.categoryId ? server.sortOrder : last(inCategory(input.categoryId))
  Object.assign(server, { ...input, sortOrder })
  logAdmin(`Sửa server ${server.id}, ${server.name}`)
  return server
}

function deleteServer(request: MockRequest) {
  const server = findById(servers, request, 'server')
  removeItem(servers, server)
  logAdmin(`Xóa server ${server.id}, ${server.name}`)
  return null
}

function moveServer(request: MockRequest) {
  const server = findById(servers, request, 'server')
  moveItem(inCategory(server.categoryId), server, directionOf(request))
  return null
}

function changePrices({ body }: MockRequest) {
  const input = body as BulkPriceInput
  if (!Number.isFinite(input.value)) throw fieldError('value', 'Vui lòng nhập phần trăm')
  const isInScope = (categoryId: number) => {
    const category = categories.find((item) => item.id === categoryId)
    return (
      (input.categoryId === undefined || categoryId === input.categoryId) &&
      (input.platformId === undefined || category?.platformId === input.platformId)
    )
  }
  const changed = servers.filter((server) => isInScope(server.categoryId) && (input.mode === 'percent' || server.cost > 0))
  for (const server of changed) server.rate = adjustedRate(server, input)
  logAdmin(`Chỉnh giá ${changed.length} server`)
  return { count: changed.length }
}

export const catalogRoutes: Route[] = [
  ['GET', '/catalog', catalog],
  ['POST', '/platforms', createPlatform],
  ['POST', '/platforms/:id', updatePlatform],
  ['POST', '/platforms/:id/delete', deletePlatform],
  ['POST', '/platforms/:id/move', movePlatform],
  ['POST', '/categories', createCategory],
  ['POST', '/categories/:id', updateCategory],
  ['POST', '/categories/:id/delete', deleteCategory],
  ['POST', '/categories/:id/move', moveCategory],
  ['POST', '/service-notes', updateCommonNotes],
  ['POST', '/servers/prices', changePrices],
  ['POST', '/servers', createServer],
  ['POST', '/servers/:id', updateServer],
  ['POST', '/servers/:id/delete', deleteServer],
  ['POST', '/servers/:id/move', moveServer],
]
