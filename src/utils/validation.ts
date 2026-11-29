import type { OSDataSnapshot } from '../types/os'

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

export function isValidHttpUrl(raw: string): boolean {
  try {
    const u = new URL(normalizeUrl(raw))
    return u.protocol === 'http:' || u.protocol === 'https:'
  } catch {
    return false
  }
}

export function isValidOSSnapshot(data: unknown): data is OSDataSnapshot {
  if (!data || typeof data !== 'object') return false
  const obj = data as Record<string, unknown>
  return (
    typeof obj.version === 'number' &&
    typeof obj.settings === 'object' &&
    obj.settings !== null &&
    Array.isArray(obj.tasks) &&
    Array.isArray(obj.resources) &&
    Array.isArray(obj.ieltsGoals) &&
    Array.isArray(obj.ieltsLogs) &&
    Array.isArray(obj.courses) &&
    Array.isArray(obj.exams) &&
    Array.isArray(obj.assignments)
  )
}

