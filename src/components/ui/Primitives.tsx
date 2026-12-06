import React, { useEffect, useState } from 'react'
import { ExternalLink, Link2 } from 'lucide-react'
import { useOS } from '../../context/OSContext'
import type { TaskPriority } from '../../types/os'
import { getCountdownParts } from '../../utils/date'
import { ResourceIcon } from '../../utils/icons'

export function Surface({
  children,
  className = '',
}: {
  children: React.ReactNode
  className?: string
}) {
  return <div className={`os-glass-card rounded-2xl ${className}`}>{children}</div>
}

export function PageHeader({
  title,
  subtitle,
  actions,
}: {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-emerald-950/10 pb-4 dark:border-emerald-500/15 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-emerald-50">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-zinc-600 dark:text-emerald-100/60">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles: Record<TaskPriority, string> = {
    P0: 'border-red-500/35 bg-red-500/10 text-red-600 dark:text-red-400',
    P1: 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300',
    P2: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    P3: 'border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-200/70',
  }
  return (
    <span
      className={`inline-flex items-center rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-medium ${styles[priority]}`}
    >
      {priority}
    </span>
  )
}

export function TagBadge({
  children,
  tone = 'neutral',
}: {
  children: React.ReactNode
  tone?: 'neutral' | 'emerald' | 'amber' | 'red' | 'indigo'
}) {
  const map = {
    neutral:
      'border-emerald-900/10 bg-emerald-950/5 text-zinc-700 dark:border-emerald-500/20 dark:bg-emerald-950/50 dark:text-emerald-100/80',
    emerald:
      'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
    amber:
      'border-amber-500/35 bg-amber-500/15 text-amber-700 dark:text-amber-300',
    red: 'border-red-500/35 bg-red-500/15 text-red-700 dark:text-red-300',
    indigo:
      'border-teal-500/35 bg-teal-500/15 text-teal-700 dark:text-teal-300',
  }
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${map[tone]}`}
    >
      {children}
    </span>
  )
}

export function LiveCountdown({
  targetDateTime,
  compact = false,
  hero = false,
}: {
  targetDateTime: string
  compact?: boolean
  hero?: boolean
}) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const parts = getCountdownParts(targetDateTime, nowMs)
  if (parts.expired) {
    return (
      <span className="font-mono-num text-xs font-medium text-zinc-500 dark:text-emerald-200/50">
        Đã qua thời điểm
      </span>
    )
  }

  const pad = (n: number) => String(n).padStart(2, '0')
  const urgent = parts.days < 3

  if (compact) {
    return (
      <span
        className={`font-mono-num text-xs font-medium ${
          urgent ? 'text-amber-600 dark:text-amber-300' : 'text-emerald-700 dark:text-emerald-300'
        }`}
      >
        {parts.days}d {pad(parts.hours)}h {pad(parts.minutes)}m {pad(parts.seconds)}s
      </span>
    )
  }

  const segments = [
    { v: pad(parts.days), l: 'Ngày' },
    { v: pad(parts.hours), l: 'Giờ' },
    { v: pad(parts.minutes), l: 'Phút' },
    { v: pad(parts.seconds), l: 'Giây' },
  ]

  if (hero) {
    return (
      <div className="grid grid-cols-4 gap-1.5 font-mono-num sm:gap-2.5">
        {segments.map((seg) => (
          <div
            key={seg.l}
            className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/25 bg-white/70 px-1.5 py-2.5 backdrop-blur-sm dark:border-emerald-400/20 dark:bg-black/35 sm:px-2 sm:py-3"
          >
            <span className="text-xl font-bold tracking-tight text-emerald-950 dark:text-white sm:text-[26px]">
              {seg.v}
            </span>
            <span className="mt-0.5 text-[10px] font-medium text-emerald-700 dark:text-emerald-200/70 sm:text-[11px]">
              {seg.l}
            </span>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1.5 font-mono-num">
      {segments.map((seg) => (
        <div
          key={seg.l}
          className={`flex min-w-[44px] flex-col items-center rounded-lg border px-2 py-1 ${
            urgent
              ? 'border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              : 'border-emerald-500/20 bg-emerald-500/5 text-zinc-900 dark:border-emerald-500/20 dark:bg-black/30 dark:text-emerald-50'
          }`}
        >
          <span className="text-sm font-semibold leading-tight">{seg.v}</span>
          <span className="text-[10px] text-zinc-500 dark:text-emerald-200/60">{seg.l}</span>
        </div>
      ))}
    </div>
  )
}

export function LinkedResourcePills({
  resourceIds,
  onEditLinks,
}: {
  resourceIds: string[]
  onEditLinks?: () => void
}) {
  const { snapshot } = useOS()
  const linked = resourceIds
    .map((id) => snapshot.resources.find((r) => r.id === id))
    .filter((r): r is NonNullable<typeof r> => Boolean(r))

  if (linked.length === 0 && !onEditLinks) return null

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {linked.map((res) => (
        <a
          key={res.id}
          href={res.url}
          target="_blank"
          rel="noopener noreferrer"
          title={`Mở ${res.title} (${res.url})`}
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/20 bg-emerald-500/5 px-2 py-1 text-xs font-medium text-emerald-800 transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/25 dark:bg-emerald-950/50 dark:text-emerald-200 dark:hover:border-emerald-400/40 dark:hover:bg-emerald-900/50"
        >
          <ResourceIcon icon={res.icon} className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span className="max-w-[160px] truncate">{res.title}</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      ))}
      {onEditLinks && (
        <button
          type="button"
          onClick={onEditLinks}
          className="inline-flex items-center gap-1 rounded-md border border-dashed border-emerald-500/30 px-2 py-1 text-xs text-zinc-600 transition hover:border-emerald-500/50 hover:text-emerald-700 dark:border-emerald-500/25 dark:text-emerald-200/70 dark:hover:text-emerald-200"
        >
          <Link2 className="h-3 w-3" />
          <span>{linked.length > 0 ? 'Sửa liên kết' : 'Gắn tài nguyên'}</span>
        </button>
      )}
    </div>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode
  title: string
  description: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-500/25 px-6 py-8 text-center dark:border-emerald-500/20">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-zinc-900 dark:text-emerald-50">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-emerald-100/60">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}
