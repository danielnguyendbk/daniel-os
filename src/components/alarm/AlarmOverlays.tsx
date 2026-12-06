import { useEffect, useState } from 'react'
import { AlarmClock, BellOff, Moon, RotateCcw, Sun, Volume2 } from 'lucide-react'
import { useOS } from '../../context/OSContext'
import { alarmAudioEngine } from '../../utils/alarmAudio'
import { DailyTrackPlayer } from './DailyTrackPlayer'

export function AlarmOverlays() {
  const {
    snapshot,
    briefing,
    alarmRinging,
    bedsideMode,
    setBedsideMode,
    dismissAlarm,
    snoozeAlarm,
    setActiveModule,
  } = useOS()

  const { alarm } = snapshot
  const [now, setNow] = useState(() => new Date())
  const [dayOffset, setDayOffset] = useState(0)
  const [wakeLockGranted, setWakeLockGranted] = useState(false)
  const wakeLockActive = bedsideMode && wakeLockGranted

  useEffect(() => {
    if (!alarmRinging && !bedsideMode) return
    const id = window.setInterval(() => setNow(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [alarmRinging, bedsideMode])

  // Manage fallback Web Audio chime while alarm is ringing
  useEffect(() => {
    if (!alarmRinging) {
      alarmAudioEngine.stopChime()
      return
    }

    const hasMusicSource =
      Boolean(alarm.playlistUrl.trim()) || alarm.customTracks.length > 0

    // If user has no music link, play chime immediately.
    // Otherwise let DailyTrackPlayer try first; it calls onPlaybackBlockedOrError after ~3.5s if blocked/offline.
    if (!hasMusicSource && alarm.fallbackChime) {
      alarmAudioEngine.startChime(alarm.volume)
    }

    return () => {
      alarmAudioEngine.stopChime()
    }
  }, [alarmRinging, alarm.playlistUrl, alarm.customTracks.length, alarm.fallbackChime, alarm.volume])

  // Request WakeLock while in Bedside Mode
  useEffect(() => {
    if (!bedsideMode) {
      return
    }

    let sentinel: { release: () => Promise<void> } | null = null
    let cancelled = false

    const requestLock = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> }
        }
        if (nav.wakeLock) {
          const lock = await nav.wakeLock.request('screen')
          if (cancelled) {
            await lock.release()
          } else {
            sentinel = lock
            setWakeLockGranted(true)
          }
        }
      } catch {
        if (!cancelled) setWakeLockGranted(false)
      }
    }

    requestLock()

    const onVisibility = () => {
      if (document.visibilityState === 'visible' && bedsideMode) {
        requestLock()
      }
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      if (sentinel) {
        sentinel.release().catch(() => undefined)
      }
      setWakeLockGranted(false)
    }
  }, [bedsideMode])

  const formattedClock = now.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })

  const formattedDate = now.toLocaleDateString('vi-VN', {
    weekday: 'long',
    day: '2-digit',
    month: '2-digit',
  })

  // 1. Fullscreen Ringing Overlay (takes priority over Bedside Mode)
  if (alarmRinging) {
    const dueTodayTasks = briefing?.dueTodayTasks.slice(0, 3) ?? []
    return (
      <div className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#040906]/98 px-4 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1.25rem+env(safe-area-inset-bottom))] text-emerald-50 backdrop-blur-xl sm:p-8">
        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center space-y-5 sm:space-y-6">
          <div className="text-center">
            <div className="mx-auto mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3.5 py-1 text-xs font-medium text-emerald-300">
              <AlarmClock className="h-3.5 w-3.5 animate-bounce" />
              {alarm.label || 'Báo thức buổi sáng'}
            </div>
            <div className="font-mono-num text-4xl font-bold tracking-tight text-white sm:text-6xl">
              {formattedClock}
            </div>
            <p className="mt-1 text-sm capitalize text-emerald-200/70">{formattedDate}</p>
          </div>

          <div className="rounded-2xl border border-emerald-500/25 bg-black/50 p-4">
            <DailyTrackPlayer
              playlistUrl={alarm.playlistUrl}
              customTracks={alarm.customTracks}
              dailyMode={alarm.dailyMode}
              volume={alarm.volume}
              autoPlay
              dayOffset={dayOffset}
              onRotateTrack={() => setDayOffset((d) => d + 1)}
              onPlaybackStarted={() => alarmAudioEngine.stopChime()}
              onPlaybackBlockedOrError={() => {
                if (alarm.fallbackChime) {
                  alarmAudioEngine.startChime(alarm.volume)
                }
              }}
              compact
            />
          </div>

          {(briefing?.todaysMission || dueTodayTasks.length > 0) && (
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/35 p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-300">
                <Sun className="h-3.5 w-3.5" />
                Mục tiêu hôm nay
              </div>
              {briefing?.todaysMission && (
                <p className="mb-2 text-xs font-medium text-emerald-100">
                  {briefing.todaysMission}
                </p>
              )}
              {dueTodayTasks.length > 0 && (
                <ul className="space-y-1.5 text-xs text-emerald-100/85">
                  {dueTodayTasks.map((t) => (
                    <li key={t.id} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                      <span className="truncate">{t.title}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => {
                alarmAudioEngine.stopChime()
                snoozeAlarm()
              }}
              className="flex items-center justify-center gap-2 rounded-2xl border border-emerald-500/30 bg-emerald-950/60 px-5 py-4 text-sm font-semibold text-emerald-200 transition hover:bg-emerald-900/60"
            >
              <RotateCcw className="h-4 w-4" />
              Báo lại +{alarm.snoozeMinutes} phút
            </button>
            <button
              type="button"
              onClick={() => {
                alarmAudioEngine.stopChime()
                dismissAlarm()
                setBedsideMode(false)
                setActiveModule('command')
              }}
              className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-5 py-4 text-sm font-semibold text-emerald-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <BellOff className="h-4 w-4" />
              Tắt báo thức & Bắt đầu ngày mới
            </button>
          </div>
        </div>
      </div>
    )
  }

  // 2. OLED Bedside Sleep Mode Overlay
  if (bedsideMode) {
    return (
      <div className="fixed inset-0 z-40 flex flex-col items-center justify-between bg-black px-5 pt-[calc(1.5rem+env(safe-area-inset-top))] pb-[calc(1.5rem+env(safe-area-inset-bottom))] text-emerald-100 select-none sm:p-6">
        <div className="flex w-full max-w-md flex-wrap items-center justify-between gap-2 text-xs text-emerald-200/50">
          <span className="inline-flex items-center gap-1.5">
            <Moon className="h-3.5 w-3.5 text-emerald-400" />
            Bedside Mode {wakeLockActive ? '· Đang giữ sáng màn hình' : ''}
          </span>
          <span>Audio đã sẵn sàng</span>
        </div>

        <div className="text-center">
          <div className="font-mono-num text-6xl font-bold tracking-tight text-emerald-50/90 sm:text-7xl">
            {formattedClock}
          </div>
          <p className="mt-2 text-sm capitalize text-emerald-200/50">{formattedDate}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-950/40 px-4 py-1.5 text-xs text-emerald-300">
            <AlarmClock className="h-3.5 w-3.5" />
            {alarm.enabled
              ? `Báo thức đặt lúc ${alarm.time}`
              : 'Báo thức đang tắt (bật lại để reo đúng giờ)'}
          </div>
        </div>

        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            onClick={() => alarmAudioEngine.playPreview(alarm.volume)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/25 px-3.5 py-2 text-xs text-emerald-300/80 transition hover:bg-emerald-500/10"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Nghe thử chuông
          </button>
          <button
            type="button"
            onClick={() => setBedsideMode(false)}
            className="rounded-xl border border-zinc-800 bg-zinc-950 px-5 py-2.5 text-xs font-medium text-zinc-300 transition hover:bg-zinc-900"
          >
            Thoát chế độ ngủ
          </button>
        </div>
      </div>
    )
  }

  return null
}
