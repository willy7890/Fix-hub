export type BackendRole = 'customer' | 'fundi'

export type AccountRole = BackendRole | 'organization' | 'admin'

export type ThemeMode = 'dark' | 'light'

export type Language = 'en' | 'sw'

export interface ApiUser {
  id: number
  phone: string
  email: string
  role: BackendRole
  is_active: boolean
  is_verified: boolean
  created_at: string
  updated_at: string
}

export interface CustomerProfile {
  id: number
  full_name: string
  user_id: number
  gender?: string | null
  date_of_birth?: string | null
  age?: number | null
  profile_picture?: number | null
  bio?: string | null
  created_at: string
  updated_at: string
}

export interface RegisterPayload {
  phone: string
  email: string
  password: string
  role: BackendRole
  requested_role?: AccountRole
  full_name?: string
}

export interface LoginPayload {
  username: string
  password: string
}

export interface TokenPair {
  access_token: string
  refresh_token: string
  token_type: string
}

export interface AccessTokenPair {
  access_token: string
  token_type: string
}

export interface AuthSession {
  accessToken: string
  refreshToken: string | null
  user: ApiUser
  displayName: string
}

export interface ApiErrorDetail {
  detail?: string | Array<{ loc?: Array<string | number>; msg?: string; type?: string }>
  message?: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  page_size: number
  total_pages: number
}
