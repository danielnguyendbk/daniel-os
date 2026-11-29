import React, { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity,
  BarChart3,
  BookMarked,
  Bot,
  Briefcase,
  CheckSquare,
  Cpu,
  ExternalLink,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Moon,
  Search,
  Settings,
  Sun,
  Vault,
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
  shortGroup: 'CORE' | 'GROWTH' | 'LIFE' | 'SYSTEM'
  icon: React.ReactNode
}[] = [
  { id: 'command', label: 'Command Center', shortGroup: 'CORE', icon: <LayoutDashboard className="h-4 w-4" /> },
  { id: 'tasks', label: 'Task Manager', shortGroup: 'CORE', icon: <CheckSquare className="h-4 w-4" /> },
  { id: 'ielts', label: 'IELTS Hub', shortGroup: 'CORE', icon: <BookMarked className="h-4 w-4" /> },
  { id: 'university', label: 'University Hub', shortGroup: 'CORE', icon: <GraduationCap className="h-4 w-4" /> },
  { id: 'vault', label: 'Knowledge Vault', shortGroup: 'CORE', icon: <Vault className="h-4 w-4" /> },
  { id: 'ai-engineer', label: 'AI Engineer Hub', shortGroup: 'GROWTH', icon: <Cpu className="h-4 w-4" /> },
  { id: 'research', label: 'Research Lab', shortGroup: 'GROWTH', icon: <FlaskConical className="h-4 w-4" /> },
  { id: 'career', label: 'Career Hub', shortGroup: 'GROWTH', icon: <Briefcase className="h-4 w-4" /> },
  { id: 'health', label: 'Health & Habits', shortGroup: 'LIFE', icon: <Activity className="h-4 w-4" /> },
  { id: 'finance', label: 'Finance', shortGroup: 'LIFE', icon: <Wallet className="h-4 w-4" /> },
  { id: 'analytics', label: 'Analytics', shortGroup: 'SYSTEM', icon: <BarChart3 className="h-4 w-4" /> },
  { id: 'settings', label: 'Dữ liệu & Cài đặt', shortGroup: 'SYSTEM', icon: <Settings className="h-4 w-4" /> },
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
      icon: <LayoutDashboard className="h-4 w-4" />,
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-[12vh] backdrop-blur-xs"
      onClick={() => setCommandPaletteOpen(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
        className="w-full max-w-xl overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex items-center gap-2.5 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm phân hệ, task, tài nguyên hoặc lệnh nhanh..."
            className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <kbd className="rounded border border-zinc-200 px-1.5 py-0.5 font-mono text-[10px] text-zinc-500 dark:border-zinc-700">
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
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left transition ${
                    selected
                      ? 'bg-zinc-100 text-zinc-900 dark:bg-zinc-900 dark:text-zinc-50'
                      : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="shrink-0 text-zinc-500 dark:text-zinc-400">{item.icon}</span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium">{item.title}</div>
                      {item.subtitle && (
                        <div className="truncate text-xs text-zinc-500 dark:text-zinc-500">
                          {item.subtitle}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="ml-3 flex shrink-0 items-center gap-2">
                    {item.group === 'Tài nguyên' && (
                      <ExternalLink className="h-3.5 w-3.5 text-zinc-400" />
                    )}
                    <span className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:border-zinc-800">
                      {item.group}
                    </span>
                  </div>
                </button>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-2 text-[11px] text-zinc-500 dark:border-zinc-800">
          <span>DANIEL OS Command Palette</span>
          <span>↑↓ chọn · Enter thực thi · Ctrl+K đóng</span>
        </div>
      </div>
    </div>
  )
}

