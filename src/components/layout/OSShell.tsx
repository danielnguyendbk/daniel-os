import React, { useEffect, useState } from 'react'
import {
  AlarmClock,
  Bell,
  Bot,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import { MODULE_NAV_ITEMS } from '../common/CommandPalette'

function SidebarTerrainSvg() {
  return (
    <svg
      viewBox="0 0 240 90"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none w-full select-none opacity-45 dark:opacity-55"
    >
      <defs>
        <linearGradient id="sidebar-hill-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#06120c" stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id="sidebar-hill-2" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#06120c" stopOpacity="0.98" />
        </linearGradient>
      </defs>
      <path
        d="M0 72 L45 36 L95 62 L145 28 L195 55 L240 34 L240 90 L0 90 Z"
        fill="url(#sidebar-hill-1)"
      />
      <path
        d="M0 84 L55 54 L105 74 L160 44 L210 68 L240 52 L240 90 L0 90 Z"
        fill="url(#sidebar-hill-2)"
      />
      <path
        d="M0 72 L45 36 L95 62 L145 28 L195 55 L240 34"
        stroke="#34d399"
        strokeOpacity="0.32"
        strokeWidth="1"
      />
    </svg>
  )
}

export function OSShell({ children }: { children: React.ReactNode }) {
  const {
    snapshot,
    briefing,
    activeModule,
    setActiveModule,
    toggleTheme,
    toggleSidebar,
    setCommandPaletteOpen,
    setAssistantDrawerOpen,
  } = useOS()

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [now, setNow] = useState(() => new Date())
  const collapsed = snapshot.settings.sidebarCollapsed

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15000)
    return () => window.clearInterval(id)
  }, [])

  const alertCount =
    (briefing?.overdueTasks.length ?? 0) + (briefing?.atRiskGoals.length ?? 0)

  const mainNav = MODULE_NAV_ITEMS.filter((i) => i.section === 'main')
  const bottomNav = MODULE_NAV_ITEMS.filter((i) => i.section === 'bottom')
  const currentNav = MODULE_NAV_ITEMS.find((m) => m.id === activeModule)

  const formattedDate = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const formattedTime = now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const renderNavList = (isMobile = false) => {
    const isCollapsed = collapsed && !isMobile
    return (
      <div className="flex flex-1 flex-col justify-between overflow-y-auto px-2.5 py-3">
        <nav className="space-y-1">
          {mainNav.map((item) => {
            const active = activeModule === item.id
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => {
                  setActiveModule(item.id)
                  if (isMobile) setMobileMenuOpen(false)
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition ${
                  active
                    ? 'border border-emerald-500/30 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-emerald-950 shadow-xs dark:border-emerald-400/25 dark:text-emerald-100'
                    : 'border border-transparent text-zinc-600 hover:bg-emerald-500/5 hover:text-zinc-900 dark:text-emerald-100/65 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-50'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <span
                  className={`shrink-0 ${
                    active
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-zinc-400 group-hover:text-emerald-600 dark:text-emerald-200/50 dark:group-hover:text-emerald-300'
                  }`}
                >
                  {item.icon}
                </span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </nav>

        <div className="mt-4 border-t border-emerald-950/10 pt-3 dark:border-emerald-500/15">
          {bottomNav.map((item) => {
            const active = activeModule === item.id
            return (
              <button
                key={item.id}
                type="button"
                title={isCollapsed ? item.label : undefined}
                onClick={() => {
                  setActiveModule(item.id)
                  if (isMobile) setMobileMenuOpen(false)
                }}
                className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition ${
                  active
                    ? 'border border-emerald-500/30 bg-gradient-to-r from-emerald-500/20 to-emerald-500/5 text-emerald-950 dark:border-emerald-400/25 dark:text-emerald-100'
                    : 'border border-transparent text-zinc-600 hover:bg-emerald-500/5 hover:text-zinc-900 dark:text-emerald-100/65 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-50'
                } ${isCollapsed ? 'justify-center px-2' : ''}`}
              >
                <span className="shrink-0 text-zinc-400 group-hover:text-emerald-500 dark:text-emerald-200/50">
                  {item.icon}
                </span>
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-[#f3f7f4] text-zinc-900 dark:bg-transparent dark:text-emerald-50">
      {/* Desktop Sidebar */}
      <aside
        className={`relative hidden shrink-0 flex-col overflow-hidden border-r border-emerald-950/10 bg-white/85 backdrop-blur-xl transition-all duration-200 dark:border-emerald-500/15 dark:bg-[#070d0a]/95 lg:flex ${
          collapsed ? 'w-[72px]' : 'w-[244px]'
        }`}
      >
        <div
          className={`flex h-16 items-center border-b border-emerald-950/10 px-3.5 dark:border-emerald-500/15 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-400/30 bg-gradient-to-br from-emerald-500/25 to-emerald-900/40 font-serif text-lg font-bold text-emerald-700 shadow-sm dark:text-emerald-300">
                D
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-zinc-900 dark:text-emerald-50">
                  Daniel OS
                </div>
                <p className="truncate text-[11px] italic text-zinc-500 dark:text-emerald-200/55">
                  {snapshot.settings.tagline}
                </p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            title={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
            className="rounded-lg p-1.5 text-zinc-500 transition hover:bg-emerald-500/10 hover:text-emerald-700 dark:text-emerald-200/60 dark:hover:text-emerald-200"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavList(false)}

        {!collapsed && (
          <div className="pointer-events-none relative mt-auto">
            <SidebarTerrainSvg />
          </div>
        )}
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/65 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col border-r border-emerald-500/15 bg-white dark:bg-[#070d0a]"
          >
            <div className="flex h-16 items-center justify-between border-b border-emerald-950/10 px-4 dark:border-emerald-500/15">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-400/30 bg-emerald-500/20 font-serif text-base font-bold text-emerald-700 dark:text-emerald-300">
                  D
                </div>
                <div>
                  <div className="text-sm font-semibold tracking-tight">Daniel OS</div>
                  <div className="text-[10px] italic text-zinc-500 dark:text-emerald-200/60">
                    {snapshot.settings.tagline}
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-emerald-500/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavList(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-emerald-950/10 bg-white/80 px-4 backdrop-blur-xl dark:border-emerald-500/15 dark:bg-[#060b08]/80 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-emerald-500/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-xs sm:text-sm">
              <span className="font-medium text-zinc-400 dark:text-emerald-200/45">OS</span>
              <span className="text-zinc-300 dark:text-emerald-500/30">/</span>
              <span className="font-semibold text-zinc-900 dark:text-emerald-50">
                {currentNav?.label ?? 'Command Center'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {snapshot.alarm.enabled && (
              <button
                type="button"
                onClick={() => setActiveModule('alarm')}
                title="Mở Báo thức & Nhạc"
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <AlarmClock className="h-3.5 w-3.5" />
                <span className="font-mono-num">{snapshot.alarm.time}</span>
              </button>
            )}

            {/* Live Date & Digital Time */}
            <div className="hidden items-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/5 px-3 py-1.5 text-xs dark:bg-black/30 md:flex">
              <CalendarDays className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="capitalize text-zinc-600 dark:text-emerald-100/75">
                {formattedDate}
              </span>
              <span className="text-emerald-500/30">|</span>
              <span className="font-mono-num font-semibold text-zinc-900 dark:text-emerald-50">
                {formattedTime}
              </span>
            </div>

            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              title="Mở Command Palette (Ctrl + K)"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-white/70 px-2.5 py-1.5 text-xs text-zinc-600 transition hover:border-emerald-500/40 hover:text-zinc-900 dark:bg-black/30 dark:text-emerald-100/75 dark:hover:text-emerald-50"
            >
              <Search className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden xl:inline">Tìm nhanh...</span>
              <kbd className="hidden rounded border border-emerald-500/25 px-1 py-0.5 font-mono text-[10px] dark:text-emerald-200/70 sm:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setAssistantDrawerOpen(true)}
              title="Daniel Assistant Briefing"
              className="relative inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/20 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:border-emerald-500/40 dark:bg-black/30 dark:text-emerald-100"
            >
              <Bell className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <Bot className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span className="hidden sm:inline">Daniel</span>
              {alertCount > 0 && (
                <span className="font-mono-num inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500/25 px-1 text-[10px] font-semibold text-amber-600 dark:text-amber-300">
                  {alertCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              title={
                snapshot.settings.theme === 'dark'
                  ? 'Chuyển sang Light Mode'
                  : 'Chuyển sang Dark Mode'
              }
              className="rounded-xl border border-emerald-500/20 bg-white/70 p-1.5 text-zinc-600 transition hover:border-emerald-500/40 dark:bg-black/30 dark:text-emerald-200"
            >
              {snapshot.settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveModule('settings')}
              title={`${snapshot.settings.ownerName} · Cài đặt`}
              className="hidden h-8 w-8 items-center justify-center rounded-full border border-emerald-400/40 bg-gradient-to-br from-emerald-500/30 to-emerald-800/50 text-xs font-semibold text-emerald-900 dark:text-emerald-100 sm:flex"
            >
              {snapshot.settings.ownerName.slice(0, 1).toUpperCase()}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}
