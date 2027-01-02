import type {
  AccessTokenPair,
  ApiErrorDetail,
  ApiUser,
  CustomerProfile,
  LoginPayload,
  RegisterPayload,
  TokenPair,
} from '@/types/api'

export const API_BASE = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/$/, '')

export class ApiError extends Error {
  readonly status: number
  readonly detail: string

  constructor(status: number, detail: string) {
    super(detail)
    this.name = 'ApiError'
    this.status = status
    this.detail = detail
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  token?: string | null
  signal?: AbortSignal
  headers?: Record<string, string>
}

function parseErrorDetail(payload: ApiErrorDetail | null, status: number): string {
  if (!payload) return `Request failed (${status})`
  if (typeof payload.detail === 'string') return payload.detail
  if (Array.isArray(payload.detail)) {
    const messages = payload.detail
      .map((entry) => (entry.msg ? `${entry.loc?.join('.') ?? 'field'}: ${entry.msg}` : null))
      .filter((entry): entry is string => entry !== null)
    if (messages.length > 0) return messages.join('; ')
  }
  return payload.message ?? `Request failed (${status})`
}

export function buildApiUrl(path: string): string {
  const cleanPath = path.startsWith('/') ? path : `/${path}`
  return `${API_BASE}${cleanPath}`
}

export function buildWebSocketUrl(path: string): string {
  const base = API_BASE.startsWith('http')
    ? API_BASE
    : `${window.location.protocol === 'https:' ? 'https' : 'http'}://${window.location.host}${API_BASE}`
  const wsBase = base.replace(/^http/, 'ws')
  return `${wsBase}${path.startsWith('/') ? path : `/${path}`}`
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token, signal, headers = {} } = options
  const requestHeaders: Record<string, string> = { Accept: 'application/json', ...headers }

  let encodedBody: BodyInit | undefined
  if (body instanceof URLSearchParams) {
    requestHeaders['Content-Type'] = 'application/x-www-form-urlencoded'
    encodedBody = body.toString()
  } else if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
    encodedBody = JSON.stringify(body)
  }

  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`
  }

  let response: Response
  try {
    response = await fetch(buildApiUrl(path), {
      method,
      headers: requestHeaders,
      body: encodedBody,
      signal,
    })
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error
    throw new ApiError(0, 'Unable to reach the server. Check your connection and try again.')
  }

  const text = await response.text()
  let payload: unknown = null
  if (text.length > 0) {
    try {
      payload = JSON.parse(text) as unknown
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, parseErrorDetail(payload as ApiErrorDetail | null, response.status))
  }

  return payload as T
}

export const authApi = {
  register(payload: RegisterPayload): Promise<ApiUser> {
    return apiRequest<ApiUser>('/register', { method: 'POST', body: payload })
  },
  login(payload: LoginPayload): Promise<TokenPair> {
    const form = new URLSearchParams()
    form.set('username', payload.username)
    form.set('password', payload.password)
    return apiRequest<TokenPair>('/login', { method: 'POST', body: form })
  },
  refresh(refreshToken: string): Promise<AccessTokenPair> {
    const query = new URLSearchParams({ refreshtoken: refreshToken }).toString()
    return apiRequest<AccessTokenPair>(`/tokenrefresh?${query}`, { method: 'POST' })
  },
  logout(refreshToken: string, accessToken: string): Promise<{ message: string }> {
    const query = new URLSearchParams({ refresh_token: refreshToken }).toString()
    return apiRequest<{ message: string }>(`/logout?${query}`, {
      method: 'POST',
      token: accessToken,
    })
  },
  me(accessToken: string): Promise<ApiUser> {
    return apiRequest<ApiUser>('/user/me', { token: accessToken })
  },
  updateMe(accessToken: string, payload: { phone?: string; email?: string }): Promise<ApiUser> {
    return apiRequest<ApiUser>('/user/me', { method: 'PUT', body: payload, token: accessToken })
  },
  changePassword(
    accessToken: string,
    oldPassword: string,
    newPassword: string,
  ): Promise<{ message: string }> {
    const query = new URLSearchParams({ old_password: oldPassword, new_password: newPassword }).toString()
    return apiRequest<{ message: string }>(`/user/password?${query}`, {
      method: 'PUT',
      token: accessToken,
    })
  },
  allUsers(accessToken: string): Promise<ApiUser[]> {
    return apiRequest<ApiUser[]>('/user/all_user', { token: accessToken })
  },
}

export const customerApi = {
  me(accessToken: string): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>('/customer/me', { token: accessToken })
  },
  create(
    accessToken: string,
    payload: { full_name: string; gender?: string; bio?: string },
  ): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>('/customer', {
      method: 'POST',
      body: payload,
      token: accessToken,
    })
  },
  update(
    accessToken: string,
    customerId: number,
    payload: { full_name?: string; gender?: string; bio?: string },
  ): Promise<CustomerProfile> {
    return apiRequest<CustomerProfile>(`/customer/customer_id?customer_id=${customerId}`, {
      method: 'PUT',
      body: payload,
      token: accessToken,
    })
  },
}

export const healthApi = {
  check(): Promise<{ message: string }> {
    return apiRequest<{ message: string }>('/health')
  },
}
