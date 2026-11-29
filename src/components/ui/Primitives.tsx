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
  return (
    <div
      className={`rounded-xl border border-zinc-200 bg-white dark:border-zinc-800/90 dark:bg-zinc-900/75 ${className}`}
    >
      {children}
    </div>
  )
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
    <div className="flex flex-col gap-3 border-b border-zinc-200 pb-4 dark:border-zinc-800/80 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  const styles: Record<TaskPriority, string> = {
    P0: 'border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-400',
    P1: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    P2: 'border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-400',
    P3: 'border-zinc-300 bg-zinc-100 text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400',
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
    neutral: 'border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-800/70 dark:text-zinc-300',
    emerald: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
    amber: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-400',
    red: 'border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-400',
    indigo: 'border-indigo-500/25 bg-indigo-500/10 text-indigo-700 dark:text-indigo-400',
  }
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${map[tone]}`}>
      {children}
    </span>
  )
}

export function LiveCountdown({
  targetDateTime,
  compact = false,
}: {
  targetDateTime: string
  compact?: boolean
}) {
  const [nowMs, setNowMs] = useState(() => Date.now())

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000)
    return () => window.clearInterval(id)
  }, [])

  const parts = getCountdownParts(targetDateTime, nowMs)
  if (parts.expired) {
    return (
      <span className="font-mono-num text-xs font-medium text-zinc-500 dark:text-zinc-400">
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
          urgent ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-700 dark:text-zinc-200'
        }`}
      >
        {parts.days}d {pad(parts.hours)}h {pad(parts.minutes)}m {pad(parts.seconds)}s
      </span>
    )
  }

  return (
    <div className="flex items-center gap-1.5 font-mono-num">
      {[
        { v: String(parts.days), l: 'ngày' },
        { v: pad(parts.hours), l: 'giờ' },
        { v: pad(parts.minutes), l: 'phút' },
        { v: pad(parts.seconds), l: 'giây' },
      ].map((seg) => (
        <div
          key={seg.l}
          className={`flex min-w-[44px] flex-col items-center rounded-lg border px-2 py-1 ${
            urgent
              ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
              : 'border-zinc-200 bg-zinc-50 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950/70 dark:text-zinc-100'
          }`}
        >
          <span className="text-sm font-semibold leading-tight">{seg.v}</span>
          <span className="text-[10px] text-zinc-500 dark:text-zinc-400">{seg.l}</span>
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
          className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-700 transition hover:border-zinc-400 hover:bg-zinc-100 dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:bg-zinc-800"
        >
          <ResourceIcon icon={res.icon} className="h-3.5 w-3.5 text-zinc-500 dark:text-zinc-400" />
          <span className="max-w-[160px] truncate">{res.title}</span>
          <ExternalLink className="h-3 w-3 opacity-60" />
        </a>
      ))}
      {onEditLinks && (
        <button
          type="button"
          onClick={onEditLinks}
          className="inline-flex items-center gap-1 rounded-md border border-dashed border-zinc-300 px-2 py-1 text-xs text-zinc-500 transition hover:border-zinc-400 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-200"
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
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 px-6 py-10 text-center dark:border-zinc-800">
      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400">
        {icon}
      </div>
      <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-zinc-400">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

