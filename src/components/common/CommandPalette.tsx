import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  AlarmClock,
  BarChart3,
  BookOpen,
  Bot,
  Briefcase,
  CheckSquare,
  Cpu,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  Home,
  Languages,
  Moon,
  Search,
  Settings,
  Sun,
  Wallet,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import type { ModuleId } from '../../types/os'
import { ResourceIcon } from '../../utils/icons'

interface CommandEntry {
  id: string
  group: 'Điều hướng' | 'Tác vụ nhanh' | 'Tasks' | 'Tài nguyên'
  title: string
  subtitle?: string
  icon: React.ReactNode
  run: () => void
}

export const MODULE_NAV_ITEMS: {
  id: ModuleId
  label: string
  section: 'main' | 'bottom'
  icon: React.ReactNode
}[] = [
  { id: 'command', label: 'Command Center', section: 'main', icon: <Home className="h-4 w-4" /> },
  { id: 'tasks', label: 'Task Manager', section: 'main', icon: <CheckSquare className="h-4 w-4" /> },
  { id: 'ielts', label: 'IELTS Hub', section: 'main', icon: <Languages className="h-4 w-4" /> },
  { id: 'university', label: 'University Hub', section: 'main', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'ai-engineer', label: 'AI Engineer Hub', section: 'main', icon: <Cpu className="h-4 w-4" /> },
  { id: 'research', label: 'Research Lab', section: 'main', icon: <FlaskConical className="h-4 w-4" /> },
  { id: 'career', label: 'Career Hub', section: 'main', icon: <Briefcase className="h-4 w-4" /> },
  { id: 'health', label: 'Health & Habits', section: 'main', icon: <Activity className="h-4 w-4" /> },
  { id: 'alarm', label: 'Báo thức & Nhạc', section: 'main', icon: <AlarmClock className="h-4 w-4" /> },
  { id: 'finance', label: 'Finance', section: 'main', icon: <Wallet className="h-4 w-4" /> },
  { id: 'vault', label: 'Knowledge Vault', section: 'main', icon: <BookOpen className="h-4 w-4" /> },
  { id: 'analytics', label: 'Analytics', section: 'main', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'settings', label: 'Cài đặt', section: 'bottom', icon: <Settings className="h-4 w-4" /> },
]

export function CommandPalette() {
  const {
    snapshot,
    commandPaletteOpen,
    setCommandPaletteOpen,
    setActiveModule,
    toggleTheme,
    setAssistantDrawerOpen,
    toggleSidebar,
  } = useOS()

  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (commandPaletteOpen) {
      setQuery('')
      setActiveIndex(0)
      setTimeout(() => inputRef.current?.focus(), 10)
    }
  }, [commandPaletteOpen])

  const entries = useMemo<CommandEntry[]>(() => {
    const list: CommandEntry[] = []

    for (const mod of MODULE_NAV_ITEMS) {
      list.push({
        id: `nav_${mod.id}`,
        group: 'Điều hướng',
        title: `Mở ${mod.label}`,
        subtitle: `Chuyển tới phân hệ ${mod.label}`,
        icon: mod.icon,
        run: () => setActiveModule(mod.id),
      })
    }

    list.push({
      id: 'act_daniel',
      group: 'Tác vụ nhanh',
      title: 'Mở Daniel Assistant Briefing',
      subtitle: 'Xem Today Mission, Next Best Action & Cảnh báo tiến độ',
      icon: <Bot className="h-4 w-4" />,
      run: () => setAssistantDrawerOpen(true),
    })

    list.push({
      id: 'act_theme',
      group: 'Tác vụ nhanh',
      title:
        snapshot.settings.theme === 'dark'
          ? 'Chuyển sang Light Mode'
          : 'Chuyển sang Dark Mode',
      subtitle: 'Đổi giao diện sáng/tối',
      icon:
        snapshot.settings.theme === 'dark' ? (
          <Sun className="h-4 w-4" />
        ) : (
          <Moon className="h-4 w-4" />
        ),
      run: () => toggleTheme(),
    })

    list.push({
      id: 'act_sidebar',
      group: 'Tác vụ nhanh',
      title: snapshot.settings.sidebarCollapsed ? 'Mở rộng Sidebar' : 'Thu gọn Sidebar',
      icon: <Home className="h-4 w-4" />,
      run: () => toggleSidebar(),
    })

    for (const res of snapshot.resources) {
      list.push({
        id: `res_${res.id}`,
        group: 'Tài nguyên',
        title: res.title,
        subtitle: `${res.type} · ${res.category} — Mở liên kết ngoài`,
        icon: <ResourceIcon icon={res.icon} className="h-4 w-4" />,
        run: () => window.open(res.url, '_blank', 'noopener,noreferrer'),
      })
    }

    for (const t of snapshot.tasks.slice(0, 25)) {
      list.push({
        id: `tsk_${t.id}`,
        group: 'Tasks',
        title: t.title,
        subtitle: `${t.category} · ${t.priority} · ${t.status}`,
        icon: <CheckSquare className="h-4 w-4" />,
        run: () => setActiveModule('tasks'),
      })
    }

    const q = query.trim().toLowerCase()
    if (!q) return list.slice(0, 18)
    return list
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.subtitle?.toLowerCase().includes(q) ?? false) ||
          item.group.toLowerCase().includes(q),
      )
      .slice(0, 20)
  }, [
    snapshot.settings.theme,
    snapshot.settings.sidebarCollapsed,
    snapshot.resources,
    snapshot.tasks,
    query,
    setActiveModule,
    setAssistantDrawerOpen,
    toggleTheme,
    toggleSidebar,
  ])

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  if (!commandPaletteOpen) return null

  const execute = (entry: CommandEntry) => {
    entry.run()
    setCommandPaletteOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setCommandPaletteOpen(false)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) => (entries.length ? (prev + 1) % entries.length : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        entries.length ? (prev - 1 + entries.length) % entries.length : 0,
      )
    } else if (e.key === 'Enter' && entries[activeIndex]) {
      e.preventDefault()
      execute(entries[activeIndex])
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/65 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-emerald-500/20 bg-white shadow-2xl dark:bg-[#09120d]"
      >
        <div className="flex items-center gap-2.5 border-b border-emerald-950/10 px-4 py-3 dark:border-emerald-500/15">
          <Search className="h-4 w-4 text-emerald-500" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm phân hệ, task, tài nguyên hoặc lệnh nhanh..."
            className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-emerald-50"
          />
          <kbd className="rounded border border-emerald-500/25 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:text-emerald-200/60">
            ESC
          </kbd>
        </div>

        <div className="max-h-[55vh] overflow-y-auto p-2">
          {entries.length === 0 ? (
            <div className="py-10 text-center text-xs text-zinc-500">
              Không tìm thấy kết quả phù hợp với &ldquo;{query}&rdquo;
            </div>
          ) : (
            entries.map((item, idx) => {
              const selected = idx === activeIndex
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => execute(item)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition ${
                    selected
                      ? 'bg-emerald-500/15 text-emerald-950 dark:text-emerald-100'
                      : 'text-zinc-600 hover:bg-emerald-500/5 dark:text-emerald-100/70'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="shrink-0 text-emerald-600 dark:text-emerald-400">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{item.title}</div>
                      {item.subtitle && (
                        <div className="truncate text-xs text-zinc-500 dark:text-emerald-200/50">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    {item.group === 'Tài nguyên' && (
                      <ExternalLink className="h-3.5 w-3.5 text-emerald-500/70" />
                    )}
                    <span className="rounded border border-emerald-500/20 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:text-emerald-200/60">
                      {item.group}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-emerald-950/10 px-4 py-2 text-[11px] text-zinc-500 dark:border-emerald-500/15 dark:text-emerald-200/50">
          <span>DANIEL OS Command Palette</span>
          <span>↑↓ chọn · Enter thực thi · Ctrl+K đóng</span>
        </div>
      </div>
    </div>
  )
}
