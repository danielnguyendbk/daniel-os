import type { AlarmConfig } from '../types/os'
import { toLocalDateKey } from './date'
import { normalizeUrl } from './validation'

export type ParsedMediaSource =
  | { kind: 'playlist'; playlistId: string; videoId?: string }
  | { kind: 'video'; videoId: string }
  | { kind: 'audio'; url: string }
  | { kind: 'invalid' }

const PLAYLIST_ID_RE = /^(PL|UU|LL|FL|OLAK5uy_|RD|EL)[A-Za-z0-9_-]{8,}$/
const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/

export function parseMediaSource(raw: string): ParsedMediaSource {
  const trimmed = raw.trim()
  if (!trimmed) return { kind: 'invalid' }

  if (PLAYLIST_ID_RE.test(trimmed)) {
    return { kind: 'playlist', playlistId: trimmed }
  }
  if (VIDEO_ID_RE.test(trimmed)) {
    return { kind: 'video', videoId: trimmed }
  }

  try {
    const url = new URL(normalizeUrl(trimmed))
    const host = url.hostname.replace(/^www\./, '').toLowerCase()
    const isYouTube =
      host === 'youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'music.youtube.com' ||
      host === 'youtu.be' ||
      host === 'youtube-nocookie.com'

    if (isYouTube) {
      const listId = url.searchParams.get('list')?.trim()
      let videoId = url.searchParams.get('v')?.trim() || undefined

      if (!videoId && host === 'youtu.be') {
        const seg = url.pathname.split('/').filter(Boolean)[0]
        if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
      }

      if (!videoId && (url.pathname.startsWith('/shorts/') || url.pathname.startsWith('/embed/'))) {
        const seg = url.pathname.split('/').filter(Boolean)[1]
        if (seg && VIDEO_ID_RE.test(seg)) videoId = seg
      }

      if (listId) {
        return { kind: 'playlist', playlistId: listId, videoId }
      }
      if (videoId) {
        return { kind: 'video', videoId }
      }
      return { kind: 'invalid' }
    }

    if (url.protocol === 'http:' || url.protocol === 'https:') {
      return { kind: 'audio', url: url.toString() }
    }
  } catch {
    return { kind: 'invalid' }
  }

  return { kind: 'invalid' }
}

/**
 * Deterministic daily track index so both Laptop and Phone pick the same song for a given date.
 */
export function getDailyTrackIndex(
  total: number,
  mode: 'sequential' | 'daily-shuffle',
  dateKey: string = toLocalDateKey(),
  offset: number = 0,
): number {
  if (total <= 0) return 0

  let base = 0
  if (mode === 'sequential') {
    const [y, m, d] = dateKey.split('-').map(Number)
    const targetUtc = Date.UTC(y || 2026, (m || 1) - 1, d || 1)
    const epochUtc = Date.UTC(2026, 0, 1)
    const daysSinceEpoch = Math.max(0, Math.floor((targetUtc - epochUtc) / 86_400_000))
    base = daysSinceEpoch
  } else {
    // FNV-1a 32-bit hash on YYYY-MM-DD
    let hash = 2166136261
    for (let i = 0; i < dateKey.length; i++) {
      hash ^= dateKey.charCodeAt(i)
      hash = Math.imul(hash, 16777619)
    }
    base = hash >>> 0
  }

  return ((base + offset) % total + total) % total
}

export function buildYouTubeWatchUrl(source: ParsedMediaSource): string | null {
  if (source.kind === 'playlist') {
    return source.videoId
      ? `https://www.youtube.com/watch?v=${encodeURIComponent(source.videoId)}&list=${encodeURIComponent(source.playlistId)}`
      : `https://www.youtube.com/playlist?list=${encodeURIComponent(source.playlistId)}`
  }
  if (source.kind === 'video') {
    return `https://www.youtube.com/watch?v=${encodeURIComponent(source.videoId)}`
  }
  if (source.kind === 'audio') {
    return source.url
  }
  return null
}

// Minimal YouTube IFrame API typings
export interface YTPlayerInstance {
  playVideo: () => void
  pauseVideo: () => void
  stopVideo: () => void
  mute: () => void
  unMute: () => void
  setVolume: (volume: number) => void
  playVideoAt: (index: number) => void
  cuePlaylist: (
    playlist: string | string[] | { listType?: string; list: string; index?: number },
  ) => void
  getPlaylist: () => string[] | null
  getPlaylistIndex: () => number
  getVideoData?: () => { video_id?: string; title?: string; author?: string }
  destroy: () => void
}

interface YTNamespace {
  Player: new (
    element: HTMLElement | string,
    options: {
      height?: string | number
      width?: string | number
      videoId?: string
      playerVars?: Record<string, string | number>
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void
        onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void
        onError?: (event: { data: number }) => void
      }
    },
  ) => YTPlayerInstance
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null

export function loadYouTubeIframeApi(timeoutMs = 8000): Promise<YTNamespace> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('Window unavailable'))
  }
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      ytApiPromise = null
      reject(new Error('Không thể tải YouTube Player (kiểm tra kết nối mạng).'))
    }, timeoutMs)

    const previousCallback = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      window.clearTimeout(timer)
      previousCallback?.()
      if (window.YT?.Player) {
        resolve(window.YT)
      } else {
        ytApiPromise = null
        reject(new Error('YouTube Player API chưa sẵn sàng.'))
      }
    }

    const existing = document.querySelector('script[src="https://www.youtube.com/iframe_api"]')
    if (!existing) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        window.clearTimeout(timer)
        ytApiPromise = null
        reject(new Error('Không tải được script YouTube IFrame API.'))
      }
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

export function encodeAlarmSyncPayload(alarm: AlarmConfig): string {
  const minimal: Omit<AlarmConfig, 'lastTriggeredDate'> = {
    enabled: alarm.enabled,
    time: alarm.time,
    daysOfWeek: alarm.daysOfWeek,
    label: alarm.label,
    playlistUrl: alarm.playlistUrl,
    dailyMode: alarm.dailyMode,
    fallbackChime: alarm.fallbackChime,
    snoozeMinutes: alarm.snoozeMinutes,
    volume: alarm.volume,
    customTracks: alarm.customTracks,
  }
  const bytes = new TextEncoder().encode(JSON.stringify(minimal))
  let binary = ''
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeAlarmSyncPayload(token: string): Partial<AlarmConfig> | null {
  try {
    const padded = token.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((token.length + 3) % 4)
    const binary = atob(padded)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i)
    }
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as Partial<AlarmConfig>
    if (!parsed || typeof parsed !== 'object' || typeof parsed.time !== 'string') {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

