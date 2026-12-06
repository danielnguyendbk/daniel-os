import React, { useEffect, useMemo, useState } from 'react'
import {
  AlarmClock,
  Bell,
  Check,
  Copy,
  Link2,
  Moon,
  Music2,
  Play,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
  Volume2,
} from 'lucide-react'
import { DailyTrackPlayer } from '../components/alarm/DailyTrackPlayer'
import { PageHeader, Surface, TagBadge } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { alarmAudioEngine } from '../utils/alarmAudio'
import { encodeAlarmSyncPayload, parseMediaSource } from '../utils/youtube'

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

const WEEK_DAYS = [
  { day: 1, label: 'T2' },
  { day: 2, label: 'T3' },
  { day: 3, label: 'T4' },
  { day: 4, label: 'T5' },
  { day: 5, label: 'T6' },
  { day: 6, label: 'T7' },
  { day: 0, label: 'CN' },
]

export function AlarmModule() {
  const {
    snapshot,
    alarmSnoozedUntil,
    pendingAlarmSync,
    applyPendingAlarmSync,
    dismissPendingAlarmSync,
    updateAlarm,
    addAlarmTrack,
    deleteAlarmTrack,
    triggerAlarmNow,
    setBedsideMode,
  } = useOS()

  const { alarm } = snapshot
  const [playlistOverride, setPlaylistOverride] = useState<string | null>(null)
  const playlistDraft = playlistOverride ?? alarm.playlistUrl
  const [newTrackTitle, setNewTrackTitle] = useState('')
  const [newTrackUrl, setNewTrackUrl] = useState('')
  const [dayOffset, setDayOffset] = useState(0)
  const [copiedKey, setCopiedKey] = useState<'sync' | 'morning' | null>(null)
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [isStandalone] = useState(() => {
    if (typeof window === 'undefined') return false
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    )
  })
  const [notifPermission, setNotifPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported',
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    const onBeforeInstall = (e: Event) => {
      e.preventDefault()
      setInstallPrompt(e as BeforeInstallPromptEvent)
    }
    window.addEventListener('beforeinstallprompt', onBeforeInstall)
    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall)
  }, [])

  const parsedPlaylist = useMemo(() => parseMediaSource(playlistDraft), [playlistDraft])

  const handleSavePlaylist = (e: React.FormEvent) => {
    e.preventDefault()
    updateAlarm({ playlistUrl: playlistDraft.trim() })
    setPlaylistOverride(null)
  }

  const handleAddTrack = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTrackUrl.trim()) return
    addAlarmTrack(newTrackTitle, newTrackUrl)
    setNewTrackTitle('')
    setNewTrackUrl('')
  }

  const toggleDay = (day: number) => {
    const exists = alarm.daysOfWeek.includes(day)
    const next = exists
      ? alarm.daysOfWeek.filter((d) => d !== day)
      : [...alarm.daysOfWeek, day]
    updateAlarm({ daysOfWeek: next })
  }

  const copyText = async (text: string, key: 'sync' | 'morning') => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      window.setTimeout(() => setCopiedKey(null), 2200)
    } catch {
      // Fallback ignored
    }
  }

  const baseAppUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${import.meta.env.BASE_URL}`
      : ''

  const syncShareUrl = useMemo(() => {
    if (!baseAppUrl) return ''
    const token = encodeAlarmSyncPayload(alarm)
    return `${baseAppUrl}?module=alarm&syncAlarm=${encodeURIComponent(token)}`
  }, [baseAppUrl, alarm])

  const morningShortcutUrl = baseAppUrl ? `${baseAppUrl}?morning=1` : ''

  const handleRequestNotification = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    const perm = await Notification.requestPermission()
    setNotifPermission(perm)
  }

  const handleInstallPwa = async () => {
    if (!installPrompt) return
    await installPrompt.prompt()
    const choice = await installPrompt.userChoice
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null)
    }
  }

  const handleEnterBedside = () => {
    alarmAudioEngine.unlock()
    setBedsideMode(true)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Báo thức & Nhạc mỗi ngày"
        subtitle="Dán link YouTube Playlist để mỗi ngày tự chọn 1 bài, dùng chung 1 link cho cả Laptop và App PWA trên điện thoại."
        actions={
          <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleEnterBedside}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300 sm:py-2"
            >
              <Moon className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Chế độ Ngủ</span>
            </button>
            <button
              type="button"
              onClick={() => {
                alarmAudioEngine.unlock()
                triggerAlarmNow()
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400 sm:py-2"
            >
              <Play className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Test báo thức</span>
            </button>
          </div>
        }
      />

      {pendingAlarmSync && (
        <Surface className="flex flex-col gap-3 border-emerald-500/40 bg-emerald-500/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-800 dark:text-emerald-200">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-500" />
              <span>Nhận cấu hình Báo thức & Playlist từ link đồng bộ</span>
            </div>
            <p className="break-all text-xs text-zinc-600 dark:text-emerald-100/75">
              Giờ: <strong className="font-mono-num">{pendingAlarmSync.time}</strong> ·{' '}
              {pendingAlarmSync.playlistUrl
                ? `Playlist: ${pendingAlarmSync.playlistUrl}`
                : `${pendingAlarmSync.customTracks?.length ?? 0} bài hát`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={dismissPendingAlarmSync}
              className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-950/50"
            >
              Bỏ qua
            </button>
            <button
              type="button"
              onClick={() => {
                applyPendingAlarmSync()
                setPlaylistOverride(null)
              }}
              className="rounded-lg bg-emerald-500 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
            >
              Áp dụng ngay
            </button>
          </div>
        </Surface>
      )}

      <div className="grid gap-4 sm:gap-6 lg:grid-cols-12">
        {/* Left: Alarm Clock Configuration */}
        <Surface className="space-y-5 p-4 sm:p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlarmClock className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">Cài đặt Giờ báo thức</h2>
            </div>
            <button
              type="button"
              onClick={() => {
                alarmAudioEngine.unlock()
                updateAlarm({ enabled: !alarm.enabled })
              }}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                alarm.enabled ? 'bg-emerald-500' : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
              aria-label="Bật hoặc tắt báo thức"
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                  alarm.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-center">
            <input
              type="time"
              value={alarm.time}
              onChange={(e) => updateAlarm({ time: e.target.value })}
              className="font-mono-num w-full max-w-[220px] bg-transparent text-center text-3xl font-bold tracking-tight text-zinc-900 outline-none dark:text-emerald-50 sm:text-4xl"
            />
            <div className="mt-2 flex items-center justify-center gap-2">
              <TagBadge tone={alarm.enabled ? 'emerald' : 'neutral'}>
                {alarm.enabled ? 'Đang bật' : 'Đang tắt'}
              </TagBadge>
              {alarmSnoozedUntil && (
                <TagBadge tone="amber">
                  Đang hoãn tới{' '}
                  {new Date(alarmSnoozedUntil).toLocaleTimeString('vi-VN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </TagBadge>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs text-zinc-500 dark:text-emerald-200/60">
              Lặp lại các ngày
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEK_DAYS.map((item) => {
                const active = alarm.daysOfWeek.includes(item.day)
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => toggleDay(item.day)}
                    className={`min-h-9 rounded-lg py-1.5 text-xs font-medium transition sm:min-h-8 ${
                      active
                        ? 'border border-emerald-500/40 bg-emerald-500/20 text-emerald-700 dark:text-emerald-200'
                        : 'border border-zinc-200 text-zinc-500 hover:bg-zinc-100 dark:border-emerald-500/15 dark:text-emerald-200/45 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-500 dark:text-emerald-200/60">
                Nhãn báo thức
              </label>
              <input
                type="text"
                value={alarm.label}
                onChange={(e) => updateAlarm({ label: e.target.value })}
                placeholder="VD: Dậy ôn IELTS & uống nước"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-emerald-500/20 dark:bg-black/40"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-zinc-500 dark:text-emerald-200/60">
                  Báo lại (phút)
                </label>
                <select
                  value={alarm.snoozeMinutes}
                  onChange={(e) => updateAlarm({ snoozeMinutes: Number(e.target.value) })}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-emerald-500/20 dark:bg-black/40"
                >
                  <option value={3}>3 phút</option>
                  <option value={5}>5 phút</option>
                  <option value={10}>10 phút</option>
                  <option value={15}>15 phút</option>
                </select>
              </div>
              <div>
                <label className="mb-1 flex items-center justify-between text-xs text-zinc-500 dark:text-emerald-200/60">
                  <span className="inline-flex items-center gap-1">
                    <Volume2 className="h-3 w-3" /> Âm lượng
                  </span>
                  <span className="font-mono-num">{alarm.volume}%</span>
                </label>
                <input
                  type="range"
                  min={10}
                  max={100}
                  value={alarm.volume}
                  onChange={(e) => updateAlarm({ volume: Number(e.target.value) })}
                  className="mt-2 w-full accent-emerald-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-between rounded-xl border border-zinc-200/80 px-3 py-2.5 dark:border-emerald-500/15">
              <div>
                <div className="text-xs font-medium">Chuông Web Audio dự phòng</div>
                <div className="text-[11px] text-zinc-500 dark:text-emerald-200/55">
                  Tự kêu nếu mất mạng hoặc YouTube bị chặn autoplay
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => alarmAudioEngine.playPreview(alarm.volume)}
                  className="rounded-lg border border-emerald-500/30 px-2 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-300"
                >
                  Nghe thử
                </button>
                <input
                  type="checkbox"
                  checked={alarm.fallbackChime}
                  onChange={(e) => updateAlarm({ fallbackChime: e.target.checked })}
                  className="h-4 w-4 accent-emerald-500"
                />
              </div>
            </div>
          </div>
        </Surface>

        {/* Right: YouTube Playlist & Today's Song */}
        <Surface className="space-y-5 p-4 sm:p-5 lg:col-span-7">
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Music2 className="h-4 w-4 shrink-0 text-emerald-500" />
              <h2 className="text-sm font-semibold">Nguồn nhạc YouTube Playlist (Mỗi ngày 1 bài)</h2>
            </div>
            <select
              value={alarm.dailyMode}
              onChange={(e) =>
                updateAlarm({ dailyMode: e.target.value as 'sequential' | 'daily-shuffle' })
              }
              className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-emerald-500/20 dark:bg-black/40 sm:w-auto sm:py-1.5"
            >
              <option value="daily-shuffle">Mỗi ngày 1 bài ngẫu nhiên (cố định theo ngày)</option>
              <option value="sequential">Xoay vòng tuần tự theo ngày</option>
            </select>
          </div>

          <form onSubmit={handleSavePlaylist} className="space-y-2">
            <label className="block text-xs text-zinc-500 dark:text-emerald-200/60">
              Dán link YouTube Playlist (hoặc YouTube Music Playlist / link MP3)
            </label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={playlistDraft}
                onChange={(e) => setPlaylistOverride(e.target.value)}
                placeholder="https://www.youtube.com/playlist?list=PL..."
                className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-emerald-500 dark:border-emerald-500/20 dark:bg-black/40"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400"
              >
                Lưu link playlist
              </button>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-zinc-500 dark:text-emerald-200/55">
              <span>
                {parsedPlaylist.kind === 'playlist' &&
                  `Đã nhận Playlist ID: ${parsedPlaylist.playlistId}`}
                {parsedPlaylist.kind === 'video' &&
                  `Đã nhận Video ID: ${parsedPlaylist.videoId}`}
                {parsedPlaylist.kind === 'audio' && 'Đã nhận link Audio trực tiếp'}
                {parsedPlaylist.kind === 'invalid' &&
                  playlistDraft.trim() !== '' &&
                  'Link chưa đúng định dạng YouTube Playlist / Video / URL âm thanh.'}
                {playlistDraft.trim() === '' &&
                  'Mẹo: Playlist trên YouTube nên để Công khai hoặc Không công khai (Unlisted) để nhúng được.'}
              </span>
            </div>
          </form>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-950/10 p-4 dark:bg-black/30">
            <DailyTrackPlayer
              playlistUrl={alarm.playlistUrl}
              customTracks={alarm.customTracks}
              dailyMode={alarm.dailyMode}
              volume={alarm.volume}
              dayOffset={dayOffset}
              onRotateTrack={() => setDayOffset((d) => d + 1)}
            />
          </div>

          {/* Optional Custom Track List */}
          <div className="space-y-3 border-t border-emerald-950/10 pt-4 dark:border-emerald-500/15">
            <div className="text-xs font-semibold text-zinc-700 dark:text-emerald-200/80">
              Danh sách bài dự phòng (tuỳ chọn nếu không dùng Playlist)
            </div>
            <form onSubmit={handleAddTrack} className="grid gap-2 sm:grid-cols-12">
              <input
                type="text"
                value={newTrackTitle}
                onChange={(e) => setNewTrackTitle(e.target.value)}
                placeholder="Tên bài hát"
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-4 dark:border-emerald-500/20 dark:bg-black/40"
              />
              <input
                type="text"
                value={newTrackUrl}
                onChange={(e) => setNewTrackUrl(e.target.value)}
                placeholder="Link YouTube hoặc MP3"
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs sm:col-span-6 dark:border-emerald-500/20 dark:bg-black/40"
              />
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-500/25 sm:col-span-2 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm
              </button>
            </form>

            {alarm.customTracks.length > 0 && (
              <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                {alarm.customTracks.map((trk) => (
                  <div
                    key={trk.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-zinc-200/70 px-3 py-1.5 text-xs dark:border-emerald-500/15"
                  >
                    <div className="min-w-0">
                      <div className="truncate font-medium">{trk.title}</div>
                      <div className="truncate text-[11px] text-zinc-500 dark:text-emerald-200/50">
                        {trk.url}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAlarmTrack(trk.id)}
                      className="rounded p-1 text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
                      aria-label="Xóa bài hát"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Surface>
      </div>

      {/* Sync Lap <-> App + PWA Installation Guide */}
      <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
        <Surface className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center gap-2">
            <Link2 className="h-4 w-4 text-emerald-500" />
            <h2 className="text-sm font-semibold">Đồng bộ Laptop ↔ Điện thoại (1 Link)</h2>
          </div>
          <p className="text-xs leading-relaxed text-zinc-600 dark:text-emerald-100/70">
            Mỗi máy lưu dữ liệu riêng trong trình duyệt. Khi chỉnh Playlist hoặc giờ báo thức trên Laptop,
            bấm copy link đồng bộ rồi gửi qua điện thoại mở lên để cập nhật ngay không cần server:
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={() => copyText(syncShareUrl, 'sync')}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 px-3.5 py-2.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300 sm:w-auto sm:py-2"
            >
              {copiedKey === 'sync' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === 'sync' ? 'Đã copy link đồng bộ!' : 'Copy link đồng bộ sang điện thoại'}
            </button>

            <button
              type="button"
              onClick={() => copyText(morningShortcutUrl, 'morning')}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2.5 text-xs font-medium text-zinc-700 transition hover:bg-zinc-100 dark:border-emerald-500/20 dark:text-emerald-200 dark:hover:bg-emerald-950/50 sm:w-auto sm:py-2"
            >
              {copiedKey === 'morning' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedKey === 'morning' ? 'Đã copy link!' : 'Copy link ?morning=1 cho Shortcut'}
            </button>
          </div>
        </Surface>

        <Surface className="space-y-3 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 text-emerald-500" />
              <h2 className="text-sm font-semibold">Cài PWA lên Điện thoại & Thông báo</h2>
            </div>
            {isStandalone && <TagBadge tone="emerald">Đang chạy chế độ App PWA</TagBadge>}
          </div>

          <ul className="space-y-1.5 text-xs text-zinc-600 dark:text-emerald-100/70">
            <li>
              <strong>Android (Chrome):</strong> Bấm nút cài bên dưới hoặc menu <code>⋮ → Cài đặt ứng dụng</code>.
            </li>
            <li>
              <strong>iPhone (Safari):</strong> Bấm biểu tượng <strong>Chia sẻ (Share)</strong> →{' '}
              <strong>Thêm vào MH chính (Add to Home Screen)</strong>.
            </li>
            <li>
              <strong>Mẹo chống ngủ quên:</strong> Khi ngủ hãy bật <em>Chế độ Ngủ (Bedside)</em> hoặc
              gắn link <code>?morning=1</code> vào báo thức gốc trên điện thoại (iOS Shortcuts / Android Routine).
            </li>
          </ul>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallPwa}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400"
              >
                <Smartphone className="h-3.5 w-3.5" />
                Cài App PWA ngay
              </button>
            )}
            <button
              type="button"
              onClick={handleRequestNotification}
              disabled={notifPermission === 'unsupported' || notifPermission === 'granted'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 px-3.5 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/10 disabled:opacity-60 dark:text-emerald-300"
            >
              <Bell className="h-3.5 w-3.5" />
              {notifPermission === 'granted'
                ? 'Đã cấp quyền thông báo'
                : notifPermission === 'denied'
                  ? 'Thông báo đang bị chặn trong trình duyệt'
                  : notifPermission === 'unsupported'
                    ? 'Trình duyệt không hỗ trợ Notification'
                    : 'Bật quyền Thông báo'}
            </button>
          </div>
        </Surface>
      </div>
    </div>
  )
}
