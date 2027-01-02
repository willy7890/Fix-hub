import { buildApiUrl } from '@/services/api'
import { storage } from '@/services/storage'

const STORAGE_KEY = 'registered-nidas'

const SEEDED_NIDAS = [
  '19901231123451234512',
  '19850815111223334455',
]

export function nidaToDigits(value: string): string {
  return value.replace(/\D/g, '').slice(0, 20)
}

export function formatNida(value: string): string {
  const digits = nidaToDigits(value)
  const parts = [digits.slice(0, 8), digits.slice(8, 13), digits.slice(13, 18), digits.slice(18, 20)]
  return parts.filter(Boolean).join('-')
}

export function isValidNidaBirthDate(digits8: string): boolean {
  if (!/^\d{8}$/.test(digits8)) return false
  const year = Number(digits8.slice(0, 4))
  const month = Number(digits8.slice(4, 6))
  const day = Number(digits8.slice(6, 8))
  const currentYear = new Date().getFullYear()
  if (year < 1900 || year > currentYear) return false
  if (month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(year, month - 1, day)
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return false
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return date <= today
}

export function isValidNidaFormat(value: string): boolean {
  const digits = nidaToDigits(value)
  if (digits.length !== 20) return false
  if (!/^\d{8}-\d{5}-\d{5}-\d{2}$/.test(value.trim())) return false
  return isValidNidaBirthDate(digits.slice(0, 8))
}

export function isValidFullName(value: string): boolean {
  const trimmed = value.trim()
  if (!/^[\p{L}]+(?:\s+[\p{L}]+)+$/u.test(trimmed)) return false
  return trimmed.split(/\s+/).every((word) => word.length >= 2)
}

function getRegisteredNidas(): string[] {
  const stored = storage.get<string[] | null>(STORAGE_KEY, null)
  if (Array.isArray(stored)) return stored
  storage.set(STORAGE_KEY, SEEDED_NIDAS)
  return SEEDED_NIDAS
}

export async function checkNidaAvailability(
  nida: string,
): Promise<{ available: boolean; source: 'server' | 'local' }> {
  const digits = nidaToDigits(nida)
  try {
    const response = await fetch(`${buildApiUrl('/v1/auth/check-nida')}?nida=${encodeURIComponent(digits)}`, {
      headers: { Accept: 'application/json' },
    })
    const contentType = response.headers.get('content-type') ?? ''
    if (response.ok && contentType.includes('application/json')) {
      const data = (await response.json()) as { available?: boolean; exists?: boolean }
      if (typeof data.available === 'boolean') return { available: data.available, source: 'server' }
      if (typeof data.exists === 'boolean') return { available: !data.exists, source: 'server' }
    }
  } catch {
    return { available: !getRegisteredNidas().includes(digits), source: 'local' }
  }
  return { available: !getRegisteredNidas().includes(digits), source: 'local' }
}

export function registerNida(nida: string): void {
  const digits = nidaToDigits(nida)
  if (digits.length !== 20) return
  const current = getRegisteredNidas()
  if (!current.includes(digits)) {
    storage.set(STORAGE_KEY, [...current, digits])
  }
}
