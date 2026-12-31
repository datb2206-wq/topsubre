import type { ApiEnvelope } from '@/types'

export const IS_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const API_URL = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  readonly status: number
  readonly fieldErrors: Record<string, string>

  constructor(message: string, status: number, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

/** Tham số query. Giá trị undefined hoặc chuỗi rỗng sẽ bị bỏ qua. */
type Query = object

function toSearchParams(query: Query = {}): URLSearchParams {
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== '') params.set(key, String(value))
  }
  return params
}

interface TransportResult {
  status: number
  payload: ApiEnvelope<unknown>
}

async function sendRequest(method: string, path: string, query: URLSearchParams, body: unknown): Promise<TransportResult> {
  const search = query.size > 0 ? `?${query}` : ''
  let response: Response
  try {
    response = await fetch(`${API_URL}${path}${search}`, {
      method,
      // Phiên đăng nhập nằm trong cookie httpOnly. Nếu backend dùng Bearer token thì thêm header tại đây.
      credentials: 'include',
      headers: { Accept: 'application/json', ...(body === undefined ? {} : { 'Content-Type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError('Không kết nối được máy chủ, vui lòng thử lại', 0)
  }
  try {
    return { status: response.status, payload: await response.json() }
  } catch {
    throw new ApiError('Máy chủ trả về dữ liệu không hợp lệ', response.status)
  }
}

async function request<T>(method: string, path: string, query?: Query, body?: unknown): Promise<T> {
  const params = toSearchParams(query)
  const { status, payload } = IS_MOCK
    ? await (await import('@/mocks/server')).handleMockRequest(method, path, params, body)
    : await sendRequest(method, path, params, body)
  if (!payload.success) throw new ApiError(payload.message, status, payload.fieldErrors)
  return payload.data as T
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, query),
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, undefined, body),
}
