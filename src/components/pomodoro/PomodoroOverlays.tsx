import { useEffect, useState } from 'react'
import {
  Activity,
  Armchair,
  CheckCircle2,
  Clock,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  ShieldAlert,
  X,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import {
  BACK_STRETCH_EXERCISES,
  getPomodoroBackgroundStyle,
  getPomodoroPresetMeta,
} from '../../utils/pomodoroThemes'
import { PomodoroOrbitalClock } from './PomodoroOrbitalClock'
import { PomodoroSceneLayer } from './PomodoroSceneLayer'
import { PomodoroYouTubeBar } from './PomodoroYouTubeBar'

export function PomodoroOverlays() {
  const {
    snapshot,
    pomodoroPhase,
    pomodoroRunning,
    pomodoroRemainingMs,
    pomodoroTargetEndMs,
    pomodoroCyclesCompleted,
    pomodoroSitMinutes,
    pomodoroBreakOverlayOpen,
    pomodoroFullscreen,
    pomodoroSnoozeUsed,
    pomodoroMidAlertActive,
    dismissPomodoroMidAlert,
    setPomodoroFullscreen,
    startPomodoro,
    pausePomodoro,
    resetPomodoro,
    completeStretchBreak,
    extendSitByTwoMinutes,
    skipPomodoroBreak,
    updatePomodoro,
  } = useOS()

  const cfg = snapshot.pomodoro
  const bgStyle = getPomodoroBackgroundStyle(cfg.backgroundPreset, cfg.customBackgroundUrl)
  const presetMeta = getPomodoroPresetMeta(cfg.backgroundPreset)

  const [stretchIndex, setStretchIndex] = useState(0)
  const [stretchSecLeft, setStretchSecLeft] = useState(BACK_STRETCH_EXERCISES[0].durationSec)
  const [stretchRunning, setStretchRunning] = useState(false)

  useEffect(() => {
    if (!pomodoroBreakOverlayOpen || !stretchRunning) return
    const id = window.setInterval(() => {
      setStretchSecLeft((prev) => {
        if (prev > 1) return prev - 1
        setStretchIndex((idx) => {
          const next = (idx + 1) % BACK_STRETCH_EXERCISES.length
          setStretchSecLeft(BACK_STRETCH_EXERCISES[next].durationSec)
          return next
        })
        return 0
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [pomodoroBreakOverlayOpen, stretchRunning])

  const selectStretch = (idx: number) => {
    setStretchIndex(idx)
    setStretchSecLeft(BACK_STRETCH_EXERCISES[idx].durationSec)
    setStretchRunning(true)
  }

  const totalPhaseMs =
    (pomodoroPhase === 'short_break'
      ? cfg.shortBreakMinutes
      : pomodoroPhase === 'long_break'
        ? cfg.longBreakMinutes
        : cfg.focusMinutes) * 60_000

  // 1. Fullscreen Break / Back-Stretch Overlay (highest priority in Pomodoro)
  if (pomodoroBreakOverlayOpen) {
    const activeStretch = BACK_STRETCH_EXERCISES[stretchIndex]
    const breakFinished = pomodoroRemainingMs <= 0

    return (
      <div
        className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-white sm:p-8"
        style={bgStyle}
      >
        <PomodoroSceneLayer preset={cfg.backgroundPreset} dimPercent={Math.max(55, cfg.backgroundDim)} />

        <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center space-y-5">
          <div className="text-center">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-3.5 py-1 text-xs font-semibold text-emerald-200 backdrop-blur-md">
              <Armchair className="h-3.5 w-3.5" />
              {pomodoroSitMinutes >= cfg.maxContinuousSitMinutes
                ? `Đã ngồi ${pomodoroSitMinutes} phút — Đứng dậy bảo vệ cột sống!`
                : 'Giờ nghỉ ngắn — Đứng dậy thả lỏng lưng & cổ'}
            </div>

            <PomodoroOrbitalClock
              phase={pomodoroPhase === 'focus' ? 'short_break' : pomodoroPhase}
              remainingMs={pomodoroRemainingMs}
              totalMs={totalPhaseMs}
              running={pomodoroRunning}
              targetEndMs={pomodoroTargetEndMs}
              accentColor={presetMeta.accentColor}
              cyclesCompleted={pomodoroCyclesCompleted}
              cyclesBeforeLongBreak={cfg.cyclesBeforeLongBreak}
            />

            <p className="mt-2 text-xs text-white/75 sm:text-sm">
              {breakFinished
                ? 'Đã hết giờ nghỉ! Xác nhận đã đứng dậy trước khi bắt đầu phiên mới.'
                : 'Nhạc Focus đã tự tạm dừng. Rời khỏi ghế và làm nhanh vài động tác bên dưới:'}
            </p>
          </div>

          {/* Guided Stretch Card */}
          <div className="space-y-3 rounded-2xl border border-white/20 bg-black/55 p-4 backdrop-blur-xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
                <Activity className="h-4 w-4" />
                Chuỗi giãn lưng tại chỗ (~2.5 phút)
              </div>
              <button
                type="button"
                onClick={() => setStretchRunning((r) => !r)}
                className="inline-flex items-center gap-1 rounded-full border border-emerald-400/35 bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-100 hover:bg-emerald-500/30"
              >
                {stretchRunning ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {stretchRunning ? `Đang đếm: ${stretchSecLeft}s` : 'Bắt đầu đếm động tác'}
              </button>
            </div>

            <div className="rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">{activeStretch.title}</span>
                <span className="font-mono-num rounded-md bg-emerald-400/20 px-2 py-0.5 text-xs font-bold text-emerald-200">
                  {stretchSecLeft}s
                </span>
              </div>
              <p className="mt-1 text-xs text-white/80">{activeStretch.instruction}</p>
            </div>

            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {BACK_STRETCH_EXERCISES.map((ex, idx) => {
                const active = idx === stretchIndex
                return (
                  <button
                    key={ex.id}
                    type="button"
                    onClick={() => selectStretch(idx)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left text-xs transition ${
                      active
                        ? 'border-emerald-400/50 bg-emerald-500/20 text-white'
                        : 'border-white/10 bg-white/5 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    <span className="truncate pr-2">{ex.title}</span>
                    <span className="font-mono-num shrink-0 text-[11px] text-emerald-300">
                      {ex.durationSec}s
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              onClick={() => {
                setStretchRunning(false)
                completeStretchBreak()
              }}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-zinc-950 shadow-lg transition hover:bg-emerald-300"
            >
              <CheckCircle2 className="h-4 w-4" />
              Đã đứng dậy & giãn cơ xong
            </button>

            {!pomodoroSnoozeUsed && (
              <button
                type="button"
                onClick={() => {
                  setStretchRunning(false)
                  extendSitByTwoMinutes()
                }}
                className="flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-black/50 px-5 py-3.5 text-xs font-semibold text-white/90 hover:bg-black/70"
              >
                <Clock className="h-4 w-4" />
                Làm cố +2 phút (1 lần)
              </button>
            )}

            {!cfg.strictBreak && (
              <button
                type="button"
                onClick={() => {
                  setStretchRunning(false)
                  skipPomodoroBreak()
                }}
                className="flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-5 py-3.5 text-xs font-medium text-white/75 hover:bg-white/20"
              >
                Bỏ qua
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      {/* 2. Fullscreen Focus Mode */}
      {pomodoroFullscreen && (
        <div
          className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-white sm:p-8"
          style={bgStyle}
        >
          <PomodoroSceneLayer preset={cfg.backgroundPreset} dimPercent={cfg.backgroundDim} />

          <div className="relative z-10 mx-auto flex w-full max-w-2xl items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-medium text-emerald-200 backdrop-blur-md">
              <Armchair className="h-3.5 w-3.5" />
              Ngồi liên tục: {pomodoroSitMinutes}/{cfg.maxContinuousSitMinutes}p
            </span>
            <button
              type="button"
              onClick={() => setPomodoroFullscreen(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md hover:bg-black/65"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              Thu nhỏ
            </button>
          </div>

          <div className="relative z-10 mx-auto my-auto flex w-full max-w-xl flex-col items-center space-y-6 py-6 text-center">
            <PomodoroOrbitalClock
              phase={pomodoroPhase}
              remainingMs={pomodoroRemainingMs}
              totalMs={totalPhaseMs}
              running={pomodoroRunning}
              targetEndMs={pomodoroTargetEndMs}
              accentColor={presetMeta.accentColor}
              cyclesCompleted={pomodoroCyclesCompleted}
              cyclesBeforeLongBreak={cfg.cyclesBeforeLongBreak}
              large
            />

            <div className="flex flex-wrap items-center justify-center gap-3">
              {pomodoroRunning ? (
                <button
                  type="button"
                  onClick={pausePomodoro}
                  className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3 text-sm font-bold text-amber-950 shadow-lg"
                >
                  <Pause className="h-4 w-4" /> Tạm dừng
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startPomodoro}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-zinc-950 shadow-lg hover:bg-emerald-300"
                >
                  <Play className="h-4 w-4" /> Bắt đầu
                </button>
              )}
              <button
                type="button"
                onClick={resetPomodoro}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md hover:bg-black/65"
                title="Đặt lại"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            <div className="w-full text-left">
              <PomodoroYouTubeBar
                youtubeUrl={cfg.youtubeUrl}
                volume={cfg.volume}
                isBreakPhase={pomodoroPhase !== 'focus'}
                isRunningFocus={pomodoroRunning && pomodoroPhase === 'focus'}
                onSaveUrl={(nextUrl) => updatePomodoro({ youtubeUrl: nextUrl })}
                compact
              />
            </div>
          </div>

          <div className="relative z-10 text-center text-[11px] text-white/60">
            Hết giờ làm việc màn hình nghỉ giãn lưng sẽ tự bật, nhạc tự tạm dừng & thông báo Desktop sẽ ghim góc màn hình.
          </div>
        </div>
      )}

      {/* 3. Non-blocking Mid-Focus 25m Posture Toast */}
      {pomodoroMidAlertActive && (
        <div className="fixed right-3 bottom-20 z-40 max-w-sm rounded-2xl border border-emerald-400/40 bg-[#08150e]/95 p-3.5 text-emerald-50 shadow-2xl backdrop-blur-xl sm:right-5 sm:bottom-5">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
            <div className="min-w-0 flex-1 text-xs">
              <div className="font-semibold text-emerald-200">Đã ngồi 25 phút</div>
              <p className="mt-0.5 text-emerald-100/75">
                Thả lỏng vai, ngồi thẳng lưng và uống ngụm nước (đồng hồ vẫn đang chạy).
              </p>
            </div>
            <button
              type="button"
              onClick={dismissPomodoroMidAlert}
              className="rounded-lg p-1 text-emerald-200/60 hover:bg-white/10 hover:text-white"
              aria-label="Đóng nhắc tư thế"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </>
  )
}
