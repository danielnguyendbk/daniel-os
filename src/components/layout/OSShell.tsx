import React, { useState } from 'react'
import {
  Bot,
  Command,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import { MODULE_NAV_ITEMS } from '../common/CommandPalette'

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
  const collapsed = snapshot.settings.sidebarCollapsed

  const alertCount =
    (briefing?.overdueTasks.length ?? 0) + (briefing?.atRiskGoals.length ?? 0)

  const currentNav = MODULE_NAV_ITEMS.find((m) => m.id === activeModule)

  const renderNavGroups = (isMobile = false) => {
    const groups: ('CORE' | 'GROWTH' | 'LIFE' | 'SYSTEM')[] = [
      'CORE',
      'GROWTH',
      'LIFE',
      'SYSTEM',
    ]
    const groupLabels: Record<string, string> = {
      CORE: 'Điều hành & Học tập',
      GROWTH: 'AI, Nghiên cứu & Sự nghiệp',
      LIFE: 'Sức khỏe & Tài chính',
      SYSTEM: 'Hệ thống',
    }

    return (
      <div className="flex-1 space-y-5 overflow-y-auto px-2.5 py-3">
        {groups.map((grp) => {
          const items = MODULE_NAV_ITEMS.filter((i) => i.shortGroup === grp)
          return (
            <div key={grp}>
              {(!collapsed || isMobile) && (
                <div className="mb-1.5 px-2.5 text-[10px] font-semibold tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                  {groupLabels[grp]}
                </div>
              )}
              <div className="space-y-0.5">
                {items.map((item) => {
                  const active = activeModule === item.id
                  return (
                    <button
                      key={item.id}
                      type="button"
                      title={collapsed && !isMobile ? item.label : undefined}
                      onClick={() => {
                        setActiveModule(item.id)
                        if (isMobile) setMobileMenuOpen(false)
                      }}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100'
                      } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
                    >
                      <span className="shrink-0">{item.icon}</span>
                      {(!collapsed || isMobile) && (
                        <span className="truncate">{item.label}</span>
                      )}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 flex-col border-r border-zinc-200 bg-white transition-all duration-200 dark:border-zinc-800/90 dark:bg-zinc-950 lg:flex ${
          collapsed ? 'w-[68px]' : 'w-[248px]'
        }`}
      >
        <div
          className={`flex h-14 items-center border-b border-zinc-200 px-3 dark:border-zinc-800/90 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          {!collapsed && (
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <div className="flex h-6 w-6 items-center justify-center rounded-md bg-zinc-900 font-mono text-xs font-bold text-white dark:bg-zinc-100 dark:text-zinc-950">
                  D
                </div>
                <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
                  DANIEL OS
                </span>
              </div>
              <p className="mt-0.5 truncate text-[10px] text-zinc-500">
                {snapshot.settings.tagline}
              </p>
            </div>
          )}
          <button
            type="button"
            onClick={toggleSidebar}
            title={collapsed ? 'Mở rộng sidebar' : 'Thu gọn sidebar'}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-900 dark:hover:text-zinc-100"
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>
        </div>

        {renderNavGroups(false)}

        <div className="border-t border-zinc-200 p-2.5 dark:border-zinc-800/90">
          {!collapsed ? (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
              <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                {snapshot.settings.ownerName}
              </div>
              <div className="text-[11px] text-zinc-500">
                {snapshot.settings.activeSemester}
              </div>
            </div>
          ) : (
            <div className="flex justify-center">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 text-xs font-semibold dark:border-zinc-800">
                {snapshot.settings.ownerName.slice(0, 1).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex bg-black/60 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-72 flex-col border-r border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
          >
            <div className="flex h-14 items-center justify-between border-b border-zinc-200 px-4 dark:border-zinc-800">
              <div>
                <div className="text-sm font-semibold tracking-tight">DANIEL OS</div>
                <div className="text-[10px] text-zinc-500">{snapshot.settings.tagline}</div>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderNavGroups(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/85 px-4 backdrop-blur-md dark:border-zinc-800/90 dark:bg-zinc-950/85 lg:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-medium text-zinc-400 dark:text-zinc-500">OS</span>
              <span className="text-zinc-300 dark:text-zinc-700">/</span>
              <span className="font-semibold text-zinc-900 dark:text-zinc-100">
                {currentNav?.label ?? 'Command Center'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCommandPaletteOpen(true)}
              className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs text-zinc-500 transition hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-700 dark:hover:text-zinc-200"
            >
              <Search className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tìm nhanh hoặc chạy lệnh...</span>
              <kbd className="hidden items-center gap-0.5 rounded border border-zinc-300 px-1 py-0.5 font-mono text-[10px] dark:border-zinc-700 sm:inline-flex">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </button>

            <button
              type="button"
              onClick={() => setAssistantDrawerOpen(true)}
              className="relative inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
            >
              <Bot className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Daniel</span>
              {alertCount > 0 && (
                <span className="font-mono-num inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-amber-500/20 px-1 text-[10px] font-semibold text-amber-600 dark:text-amber-400">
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
              className="rounded-lg border border-zinc-200 bg-white p-1.5 text-zinc-600 transition hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {snapshot.settings.theme === 'dark' ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  )
}

