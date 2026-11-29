import type { RecurrenceRule } from '../types/os'

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`
}

export function toLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function toLocalDateTimeInput(date: Date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${d}T${hh}:${mm}`
}

export function parseDateSafe(value?: string): Date | null {
  if (!value) return null
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function isOverdue(deadline?: string, nowMs: number = Date.now()): boolean {
  const d = parseDateSafe(deadline)
  if (!d) return false
  return d.getTime() < nowMs
}

export function isDueToday(deadline?: string, now: Date = new Date()): boolean {
  const d = parseDateSafe(deadline)
  if (!d) return false
  return isSameDay(d, now)
}

export function daysUntil(target?: string, nowMs: number = Date.now()): number | null {
  const d = parseDateSafe(target)
  if (!d) return null
  return Math.ceil((d.getTime() - nowMs) / (1000 * 60 * 60 * 24))
}

export interface CountdownParts {
  expired: boolean
  totalMs: number
  days: number
  hours: number
  minutes: number
  seconds: number
}

export function getCountdownParts(targetIso: string, nowMs: number = Date.now()): CountdownParts {
  const d = parseDateSafe(targetIso)
  if (!d) {
    return { expired: true, totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const diff = d.getTime() - nowMs
  if (diff <= 0) {
    return { expired: true, totalMs: 0, days: 0, hours: 0, minutes: 0, seconds: 0 }
  }
  const totalSeconds = Math.floor(diff / 1000)
  const days = Math.floor(totalSeconds / 86400)
  const hours = Math.floor((totalSeconds % 86400) / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60
  return { expired: false, totalMs: diff, days, hours, minutes, seconds }
}

export function formatShortDateTime(value?: string): string {
  const d = parseDateSafe(value)
  if (!d) return 'Không có hạn'
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateOnly(value?: string): string {
  const d = parseDateSafe(value)
  if (!d) return '—'
  return d.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function nextRecurrenceDeadline(currentDeadline: string | undefined, rule: RecurrenceRule): string | undefined {
  if (rule === 'none') return currentDeadline
  const base = parseDateSafe(currentDeadline) ?? new Date()
  const next = new Date(base)
  if (rule === 'daily') {
    next.setDate(next.getDate() + 1)
  } else if (rule === 'weekly') {
    next.setDate(next.getDate() + 7)
  } else if (rule === 'monthly') {
    next.setMonth(next.getMonth() + 1)
  }
  return toLocalDateTimeInput(next)
}

export function getLastNDaysKeys(n: number, endDate: Date = new Date()): string[] {
  const keys: string[] = []
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(endDate)
    d.setDate(d.getDate() - i)
    keys.push(toLocalDateKey(d))
  }
  return keys
}

