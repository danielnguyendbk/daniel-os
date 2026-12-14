import React, { useState } from 'react'
import {
  Activity,
  Armchair,
  Bell,
  BellRing,
  Image as ImageIcon,
  Maximize2,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import type { PomodoroBackgroundPreset, PomodoroPhase } from '../../types/os'
import { toLocalDateKey } from '../../utils/date'
import {
  POMODORO_BACKGROUND_PRESETS,
  compressImageToDataUrl,
  getPomodoroBackgroundStyle,
  getPomodoroPresetMeta,
} from '../../utils/pomodoroThemes'
import { Surface } from '../ui/Primitives'
import { PomodoroOrbitalClock } from './PomodoroOrbitalClock'
import { PomodoroSceneLayer } from './PomodoroSceneLayer'
import { PomodoroYouTubeBar } from './PomodoroYouTubeBar'

const PRESET_SCHEDULES = [
  { label: '45 / 10 (Mặc định)', focus: 45, short: 10, long: 15, maxSit: 45 },
  { label: '30 / 5 (Bảo vệ lưng)', focus: 30, short: 5, long: 15, maxSit: 35 },
  { label: '25 / 5 (Pomodoro)', focus: 25, short: 5, long: 15, maxSit: 40 },
]

export function PomodoroPanel() {
  const {
    snapshot,
    pomodoroPhase,
    pomodoroRunning,
    pomodoroRemainingMs,
    pomodoroTargetEndMs,
    pomodoroCyclesCompleted,
    pomodoroSitMinutes,
    setPomodoroFullscreen,
    updatePomodoro,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    switchPomodoroPhase,
    openPomodoroBreakOverlay,
    setPomodoroBackComfort,
    testPomodoroNotification,
  } = useOS()

  const cfg = snapshot.pomodoro
  const todayKey = toLocalDateKey()
  const todayStat = snapshot.pomodoroStats.find((s) => s.date === todayKey)

  const [showSettings, setShowSettings] = useState(false)
  const [customUrlOverride, setCustomUrlOverride] = useState<string | null>(null)
  const customBgDraft = customUrlOverride ?? cfg.customBackgroundUrl
  const [bgError, setBgError] = useState('')
  const [notifPerm, setNotifPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  )
  const [notifFeedback, setNotifFeedback] = useState('')

  const handleEnableOrTestDesktopNotif = async () => {
    setNotifFeedback('')
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifPerm('unsupported')
      return
    }
    const ok = await testPomodoroNotification()
    setNotifPerm(Notification.permission)
    if (ok) {
      updatePomodoro({ desktopNotifyEnabled: true })
      setNotifFeedback('Đã gửi thông báo mẫu ra góc màn hình!')
    } else if (Notification.permission === 'denied') {
      setNotifFeedback('Trình duyệt đang chặn — bấm biểu tượng ổ khóa trên URL để bật.')
    }
  }

  const totalPhaseMs =
    (pomodoroPhase === 'short_break'
      ? cfg.shortBreakMinutes
      : pomodoroPhase === 'long_break'
        ? cfg.longBreakMinutes
        : cfg.focusMinutes) * 60_000

  const sitRatioPct = Math.min(
    100,
    Math.round((pomodoroSitMinutes / Math.max(1, cfg.maxContinuousSitMinutes)) * 100),
  )
  const sitOverThreshold = pomodoroSitMinutes >= cfg.maxContinuousSitMinutes

  const bgStyle = getPomodoroBackgroundStyle(cfg.backgroundPreset, cfg.customBackgroundUrl)
  const presetMeta = getPomodoroPresetMeta(cfg.backgroundPreset)

  const handleUploadBackground = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setBgError('')
      const dataUrl = await compressImageToDataUrl(file)
      updatePomodoro({ backgroundPreset: 'custom', customBackgroundUrl: dataUrl })
      setCustomUrlOverride(null)
    } catch (err) {
      setBgError(err instanceof Error ? err.message : 'Không tải được ảnh nền.')
    } finally {
      e.target.value = ''
    }
  }

  const applyCustomBgUrl = (e: React.FormEvent) => {
    e.preventDefault()
    const trimmed = customBgDraft.trim()
    if (!trimmed) {
      updatePomodoro({ backgroundPreset: 'emerald', customBackgroundUrl: '' })
      setCustomUrlOverride(null)
      return
    }
    updatePomodoro({ backgroundPreset: 'custom', customBackgroundUrl: trimmed })
    setCustomUrlOverride(null)
  }

  return (
    <Surface className="overflow-hidden border-emerald-500/25 p-0 shadow-xl">
      <div className="relative overflow-hidden p-4 text-white sm:p-6 lg:p-7" style={bgStyle}>
        <PomodoroSceneLayer preset={cfg.backgroundPreset} dimPercent={cfg.backgroundDim} />

        <div className="relative z-10 space-y-6">
          {/* Floating Glass Header */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/35 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                <Armchair className="h-3.5 w-3.5 text-emerald-300" />
                Focus Studio
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md ${
                  sitOverThreshold
                    ? 'border-red-400/50 bg-red-500/25 text-red-100'
                    : 'border-white/15 bg-black/30 text-white/80'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    sitOverThreshold ? 'animate-ping bg-red-400' : 'bg-emerald-400'
                  }`}
                />
                Ngồi {pomodoroSitMinutes}/{cfg.maxContinuousSitMinutes}p
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {notifPerm !== 'unsupported' && (
                <button
                  type="button"
                  onClick={() => void handleEnableOrTestDesktopNotif()}
                  title="Thông báo ngoài Desktop"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition ${
                    notifPerm === 'granted' && cfg.desktopNotifyEnabled
                      ? 'border-emerald-400/35 bg-emerald-500/15 text-emerald-100 hover:bg-emerald-500/25'
                      : 'border-amber-400/45 bg-amber-400/20 text-amber-100 hover:bg-amber-400/30'
                  }`}
                >
                  {notifPerm === 'granted' && cfg.desktopNotifyEnabled ? (
                    <BellRing className="h-3.5 w-3.5" />
                  ) : (
                    <Bell className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {notifPerm === 'granted' && cfg.desktopNotifyEnabled
                      ? 'Test thông báo'
                      : 'Bật thông báo Desktop'}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setShowSettings((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-md transition ${
                  showSettings
                    ? 'border-white/50 bg-white/25 text-white'
                    : 'border-white/20 bg-black/35 text-white/85 hover:bg-black/55'
                }`}
              >
                <Settings2 className="h-3.5 w-3.5" />
                Tùy chỉnh & Nền
              </button>

              <button
                type="button"
                onClick={() => setPomodoroFullscreen(true)}
                title="Mở toàn màn hình"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white/85 backdrop-blur-md transition hover:bg-black/55 sm:w-auto sm:gap-1.5 sm:px-3"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden text-[11px] font-medium sm:inline">Focus Mode</span>
              </button>
            </div>
          </div>

          {notifFeedback && (
            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-2 text-center text-xs text-emerald-100 backdrop-blur-md">
              {notifFeedback}
            </div>
          )}

          {/* Center Ambient Hero Stage */}
          <div className="flex flex-col items-center space-y-5 py-1">
            {/* Phase Pill Switcher */}
            <div className="grid w-full max-w-md grid-cols-3 gap-1 rounded-full border border-white/15 bg-black/40 p-1 backdrop-blur-md sm:inline-flex sm:w-auto">
              {(
                [
                  { id: 'focus', label: `Focus ${cfg.focusMinutes}p`, fullLabel: `Tập trung · ${cfg.focusMinutes}p` },
                  { id: 'short_break', label: `Nghỉ ${cfg.shortBreakMinutes}p`, fullLabel: `Đứng nghỉ · ${cfg.shortBreakMinutes}p` },
                  { id: 'long_break', label: `Dài ${cfg.longBreakMinutes}p`, fullLabel: `Nghỉ dài · ${cfg.longBreakMinutes}p` },
                ] as { id: PomodoroPhase; label: string; fullLabel: string }[]
              ).map((tab) => {
                const active = pomodoroPhase === tab.id
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchPomodoroPhase(tab.id)}
                    className={`min-w-0 truncate rounded-full px-2.5 py-1.5 text-[11px] font-semibold transition sm:px-4 sm:text-xs ${
                      active
                        ? 'bg-white text-zinc-950 shadow-sm'
                        : 'text-white/75 hover:text-white'
                    }`}
                  >
                    <span className="sm:hidden">{tab.label}</span>
                    <span className="hidden sm:inline">{tab.fullLabel}</span>
                  </button>
                )
              })}
            </div>

            {/* Glowing Orbital SVG Clock */}
            <PomodoroOrbitalClock
              phase={pomodoroPhase}
              remainingMs={pomodoroRemainingMs}
              totalMs={totalPhaseMs}
              running={pomodoroRunning}
              targetEndMs={pomodoroTargetEndMs}
              accentColor={presetMeta.accentColor}
              cyclesCompleted={pomodoroCyclesCompleted}
              cyclesBeforeLongBreak={cfg.cyclesBeforeLongBreak}
            />

            {/* Primary Floating Action Controls */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              {pomodoroRunning ? (
                <button
                  type="button"
                  onClick={pausePomodoro}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-2.5 text-xs font-bold text-amber-950 shadow-lg shadow-amber-500/20 transition hover:scale-[1.02] hover:bg-amber-300"
                >
                  <Pause className="h-4 w-4" />
                  Tạm dừng
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startPomodoro}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-bold text-zinc-950 shadow-lg transition hover:scale-[1.02] hover:bg-emerald-300"
                >
                  <Play className="h-4 w-4" />
                  {pomodoroRemainingMs < totalPhaseMs ? 'Tiếp tục Focus' : 'Bắt đầu Focus'}
                </button>
              )}

              <button
                type="button"
                onClick={resetPomodoro}
                title="Đặt lại đồng hồ"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white/85 backdrop-blur-md transition hover:bg-black/60"
              >
                <RotateCcw className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={openPomodoroBreakOverlay}
                className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-4 py-2.5 text-xs font-semibold text-emerald-100 backdrop-blur-md transition hover:bg-emerald-500/35"
              >
                <Activity className="h-3.5 w-3.5" />
                Đứng giãn lưng ngay
              </button>
            </div>
          </div>

          {/* Bottom Frosted-Glass Bento Dock */}
          <div className="grid gap-3.5 lg:grid-cols-12">
            {/* Posture & Telemetry Glass Card */}
            <div className="min-w-0 space-y-3 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md lg:col-span-6">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 font-medium text-white/85">
                  <ShieldAlert
                    className={`h-3.5 w-3.5 ${sitOverThreshold ? 'text-red-400' : 'text-emerald-300'}`}
                  />
                  Bảo vệ cột sống hôm nay
                </span>
                <span className="font-mono-num text-[11px] text-white/75">
                  Ngồi {pomodoroSitMinutes}p / {cfg.maxContinuousSitMinutes}p
                </span>
              </div>

              <div className="h-1.5 overflow-hidden rounded-full bg-white/15">
                <div
                  className={`h-full rounded-full transition-all ${
                    sitOverThreshold
                      ? 'bg-red-500'
                      : sitRatioPct > 75
                        ? 'bg-amber-400'
                        : 'bg-emerald-400'
                  }`}
                  style={{ width: `${sitRatioPct}%` }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
                  <div className="font-mono-num text-sm font-bold text-white">
                    {todayStat?.completedSessions ?? 0}
                  </div>
                  <div className="text-[10px] text-white/60">Phiên xong</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
                  <div className="font-mono-num text-sm font-bold text-emerald-300">
                    {todayStat?.stretchBreaksDone ?? 0}
                  </div>
                  <div className="text-[10px] text-white/60">Lần giãn lưng</div>
                </div>
                <div className="rounded-xl border border-white/10 bg-white/5 px-2 py-2">
                  <div className="font-mono-num text-sm font-bold text-white">
                    {todayStat?.focusMinutes ?? 0}p
                  </div>
                  <div className="text-[10px] text-white/60">Phút Focus</div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5 text-[11px]">
                <span className="text-white/70">Độ khỏe lưng hôm nay (1 mỏi → 5 khỏe):</span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((score) => {
                    const selected = todayStat?.backComfort === score
                    return (
                      <button
                        key={score}
                        type="button"
                        onClick={() => setPomodoroBackComfort(score)}
                        className={`font-mono-num h-6 w-6 rounded-lg text-[11px] font-semibold transition ${
                          selected
                            ? 'bg-emerald-400 text-emerald-950'
                            : 'bg-white/10 text-white/75 hover:bg-white/20'
                        }`}
                      >
                        {score}
                      </button>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* YouTube Soundscape Deck */}
            <div className="min-w-0 lg:col-span-6">
              <PomodoroYouTubeBar
                youtubeUrl={cfg.youtubeUrl}
                volume={cfg.volume}
                isBreakPhase={pomodoroPhase !== 'focus'}
                isRunningFocus={pomodoroRunning && pomodoroPhase === 'focus'}
                onSaveUrl={(nextUrl) => updatePomodoro({ youtubeUrl: nextUrl })}
              />
            </div>
          </div>

          {/* Expandable Settings & Scenic Background Customizer */}
          {showSettings && (
            <div className="grid gap-5 rounded-2xl border border-white/20 bg-black/65 p-4 backdrop-blur-xl lg:grid-cols-2">
              {/* Time & Posture Rules */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                  <Sparkles className="h-3.5 w-3.5" />
                  Cài đặt thời gian & Chống đau lưng (Chu kỳ: {pomodoroCyclesCompleted})
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {PRESET_SCHEDULES.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() =>
                        updatePomodoro({
                          focusMinutes: p.focus,
                          shortBreakMinutes: p.short,
                          longBreakMinutes: p.long,
                          maxContinuousSitMinutes: p.maxSit,
                        })
                      }
                      className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500/25"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">Focus (phút)</label>
                    <input
                      type="number"
                      min={1}
                      max={180}
                      value={cfg.focusMinutes}
                      onChange={(e) =>
                        updatePomodoro({ focusMinutes: Math.max(1, Number(e.target.value) || 45) })
                      }
                      className="font-mono-num w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">Nghỉ ngắn</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={cfg.shortBreakMinutes}
                      onChange={(e) =>
                        updatePomodoro({
                          shortBreakMinutes: Math.max(1, Number(e.target.value) || 10),
                        })
                      }
                      className="font-mono-num w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">Nghỉ dài</label>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={cfg.longBreakMinutes}
                      onChange={(e) =>
                        updatePomodoro({
                          longBreakMinutes: Math.max(1, Number(e.target.value) || 15),
                        })
                      }
                      className="font-mono-num w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] text-white/65">Ngồi tối đa</label>
                    <input
                      type="number"
                      min={15}
                      max={120}
                      value={cfg.maxContinuousSitMinutes}
                      onChange={(e) =>
                        updatePomodoro({
                          maxContinuousSitMinutes: Math.max(15, Number(e.target.value) || 45),
                        })
                      }
                      className="font-mono-num w-full rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white"
                    />
                  </div>
                </div>

                <div className="space-y-2 text-xs">
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <span>Nhắc chỉnh tư thế ở phút 25 (khi phiên ≥ 35p)</span>
                    <input
                      type="checkbox"
                      checked={cfg.midPostureReminder}
                      onChange={(e) => updatePomodoro({ midPostureReminder: e.target.checked })}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <span>Strict Break (khóa bỏ qua, bắt đứng dậy giãn lưng)</span>
                    <input
                      type="checkbox"
                      checked={cfg.strictBreak}
                      onChange={(e) => updatePomodoro({ strictBreak: e.target.checked })}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <span>Chuông báo Web Audio khi hết giờ</span>
                    <input
                      type="checkbox"
                      checked={cfg.soundEnabled}
                      onChange={(e) => updatePomodoro({ soundEnabled: e.target.checked })}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                    <span>Thông báo ngoài Desktop (ghim góc màn hình)</span>
                    <input
                      type="checkbox"
                      checked={cfg.desktopNotifyEnabled}
                      onChange={(e) => updatePomodoro({ desktopNotifyEnabled: e.target.checked })}
                      className="h-4 w-4 accent-emerald-400"
                    />
                  </label>
                </div>
              </div>

              {/* Background Customizer */}
              <div className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-200">
                  <ImageIcon className="h-3.5 w-3.5" />
                  Chọn Chủ đề Cảnh nền & Ảnh riêng
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {POMODORO_BACKGROUND_PRESETS.map((preset) => {
                    const active = cfg.backgroundPreset === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updatePomodoro({
                            backgroundPreset: preset.id as PomodoroBackgroundPreset,
                          })
                        }
                        className={`flex flex-col items-start gap-1 rounded-xl border p-2 text-left transition ${
                          active
                            ? 'border-emerald-400 bg-emerald-500/20 text-white'
                            : 'border-white/15 bg-white/5 text-white/75 hover:border-white/35'
                        }`}
                      >
                        <span
                          className={`h-6 w-full rounded-lg bg-gradient-to-br ${preset.swatchClass}`}
                        />
                        <span className="w-full truncate text-[11px] font-semibold">
                          {preset.label}
                        </span>
                        <span className="w-full truncate text-[10px] text-white/55">
                          {preset.subtitle}
                        </span>
                      </button>
                    )
                  })}
                </div>

                <form onSubmit={applyCustomBgUrl} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={customBgDraft}
                    onChange={(e) => setCustomUrlOverride(e.target.value)}
                    onPaste={(e) => {
                      const items = Array.from(e.clipboardData?.items ?? [])
                      const imgItem = items.find((it) => it.type.startsWith('image/'))
                      const file = imgItem?.getAsFile()
                      if (file) {
                        e.preventDefault()
                        setBgError('')
                        compressImageToDataUrl(file)
                          .then((dataUrl) => {
                            updatePomodoro({
                              backgroundPreset: 'custom',
                              customBackgroundUrl: dataUrl,
                            })
                            setCustomUrlOverride(null)
                          })
                          .catch((err) =>
                            setBgError(
                              err instanceof Error ? err.message : 'Không dán được ảnh nền.',
                            ),
                          )
                      }
                    }}
                    placeholder="Dán link ảnh hoặc Ctrl+V ảnh từ clipboard..."
                    className="flex-1 rounded-lg border border-white/15 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-white/40"
                  />
                  <div className="flex items-center gap-1.5">
                    <button
                      type="submit"
                      className="rounded-lg border border-emerald-400/35 bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-100 hover:bg-emerald-500/30"
                    >
                      Đặt ảnh URL
                    </button>
                    <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2.5 py-1.5 text-xs text-white hover:bg-white/20">
                      <Upload className="h-3.5 w-3.5" />
                      Tải ảnh
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleUploadBackground}
                        className="hidden"
                      />
                    </label>
                  </div>
                </form>

                {bgError && <p className="text-[11px] text-red-300">{bgError}</p>}

                <div>
                  <label className="mb-1 flex items-center justify-between text-[11px] text-white/70">
                    <span>Độ phủ tối nền (dễ đọc chữ)</span>
                    <span className="font-mono-num">{cfg.backgroundDim}%</span>
                  </label>
                  <input
                    type="range"
                    min={20}
                    max={85}
                    value={cfg.backgroundDim}
                    onChange={(e) => updatePomodoro({ backgroundDim: Number(e.target.value) })}
                    className="w-full accent-emerald-400"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Surface>
  )
}
