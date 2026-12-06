import { useEffect, useMemo, useRef, useState } from 'react'
import { ExternalLink, Music2, RefreshCw, Volume2 } from 'lucide-react'
import type { AlarmTrack } from '../../types/os'
import { toLocalDateKey } from '../../utils/date'
import {
  buildYouTubeWatchUrl,
  getDailyTrackIndex,
  loadYouTubeIframeApi,
  parseMediaSource,
  type ParsedMediaSource,
  type YTPlayerInstance,
} from '../../utils/youtube'

interface DailyTrackPlayerProps {
  playlistUrl: string
  customTracks: AlarmTrack[]
  dailyMode: 'sequential' | 'daily-shuffle'
  volume: number
  autoPlay?: boolean
  dayOffset?: number
  onRotateTrack?: () => void
  onPlaybackStarted?: () => void
  onPlaybackBlockedOrError?: () => void
  compact?: boolean
}

export function DailyTrackPlayer({
  playlistUrl,
  customTracks,
  dailyMode,
  volume,
  autoPlay = false,
  dayOffset = 0,
  onRotateTrack,
  onPlaybackStarted,
  onPlaybackBlockedOrError,
  compact = false,
}: DailyTrackPlayerProps) {
  const todayKey = toLocalDateKey()
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const onStartRef = useRef(onPlaybackStarted)
  const onFailRef = useRef(onPlaybackBlockedOrError)

  useEffect(() => {
    onStartRef.current = onPlaybackStarted
    onFailRef.current = onPlaybackBlockedOrError
  }, [onPlaybackStarted, onPlaybackBlockedOrError])

  const [ytState, setYtState] = useState<{
    sourceKey: string
    status: 'idle' | 'loading' | 'ready' | 'playing' | 'error'
    error: string
    meta: { title?: string; index?: number; total?: number }
  }>({
    sourceKey: '',
    status: 'idle',
    error: '',
    meta: {},
  })

  const resolvedSource = useMemo<{
    source: ParsedMediaSource
    label: string
    sublabel: string
  }>(() => {
    const primary = parseMediaSource(playlistUrl)
    if (primary.kind === 'playlist') {
      return {
        source: primary,
        label: 'YouTube Playlist hằng ngày',
        sublabel: `Playlist ID: ${primary.playlistId}`,
      }
    }
    if (primary.kind === 'video') {
      return {
        source: primary,
        label: 'Video YouTube đã chọn',
        sublabel: `Video ID: ${primary.videoId}`,
      }
    }
    if (primary.kind === 'audio') {
      return {
        source: primary,
        label: 'Link Audio trực tiếp',
        sublabel: primary.url,
      }
    }

    if (customTracks.length > 0) {
      const idx = getDailyTrackIndex(customTracks.length, dailyMode, todayKey, dayOffset)
      const picked = customTracks[idx]
      const parsed = parseMediaSource(picked.url)
      return {
        source: parsed,
        label: picked.title,
        sublabel: `Bài ${idx + 1}/${customTracks.length} hôm nay (${todayKey})`,
      }
    }

    return {
      source: { kind: 'invalid' },
      label: 'Chưa có link playlist hoặc bài hát',
      sublabel: 'Dán link YouTube Playlist ở trên để mỗi ngày phát 1 bài.',
    }
  }, [playlistUrl, customTracks, dailyMode, todayKey, dayOffset])

  const watchUrl = useMemo(() => buildYouTubeWatchUrl(resolvedSource.source), [resolvedSource.source])

  // Sync volume to active player
  useEffect(() => {
    if (playerRef.current) {
      try {
        playerRef.current.setVolume(volume)
      } catch {
        // Ignore if player not ready yet
      }
    }
    if (audioRef.current) {
      audioRef.current.volume = Math.min(1, Math.max(0, volume / 100))
    }
  }, [volume])

  // Mount YouTube IFrame Player API when source is a YouTube video or playlist
  const sourceKey =
    resolvedSource.source.kind === 'playlist'
      ? `pl:${resolvedSource.source.playlistId}:${dayOffset}:${dailyMode}`
      : resolvedSource.source.kind === 'video'
        ? `vid:${resolvedSource.source.videoId}`
        : ''

  useEffect(() => {
    const src = resolvedSource.source
    if ((src.kind !== 'playlist' && src.kind !== 'video') || !sourceKey) {
      return
    }

    let cancelled = false
    let pickedDaily = false
    let watchdogTimer: number | null = null

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return

        // Clear any previous inner element cleanly
        containerRef.current.innerHTML = ''
        const mountNode = document.createElement('div')
        containerRef.current.appendChild(mountNode)
        setYtState({ sourceKey, status: 'loading', error: '', meta: {} })

        const playerVars: Record<string, string | number> = {
          autoplay: autoPlay ? 1 : 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        }

        if (src.kind === 'playlist') {
          playerVars.listType = 'playlist'
          playerVars.list = src.playlistId
        }

        const playerOptions: {
          height?: string | number
          width?: string | number
          videoId?: string
          playerVars?: Record<string, string | number>
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void
            onError?: (event: { data: number }) => void
          }
        } = {
          width: '100%',
          height: compact ? 180 : 220,
          playerVars,
          events: {
            onReady: ({ target }) => {
              if (cancelled) return
              try {
                target.setVolume(volume)
              } catch {
                // Ignore
              }

              let metaUpdate: { title?: string; index?: number; total?: number } = {}
              if (src.kind === 'playlist') {
                const list = target.getPlaylist()
                if (Array.isArray(list) && list.length > 0) {
                  pickedDaily = true
                  const idx = getDailyTrackIndex(list.length, dailyMode, todayKey, dayOffset)
                  metaUpdate = { index: idx, total: list.length }
                  if (autoPlay) {
                    target.playVideoAt(idx)
                  } else if (idx > 0 && typeof target.cuePlaylist === 'function') {
                    target.cuePlaylist({ listType: 'playlist', list: src.playlistId, index: idx })
                  }
                } else if (autoPlay) {
                  target.playVideo()
                }
              } else if (autoPlay) {
                target.playVideo()
              }

              setYtState((prev) => ({
                sourceKey,
                status: 'ready',
                error: '',
                meta: { ...prev.meta, ...metaUpdate },
              }))

              if (autoPlay) {
                watchdogTimer = window.setTimeout(() => {
                  if (!cancelled) {
                    onFailRef.current?.()
                  }
                }, 3500)
              }
            },
            onStateChange: ({ data, target }) => {
              if (cancelled) return
              // Try picking daily index once playlist array populates after CUED(5) or PLAYING(1)
              if (src.kind === 'playlist' && !pickedDaily) {
                const list = target.getPlaylist()
                if (Array.isArray(list) && list.length > 0) {
                  pickedDaily = true
                  const idx = getDailyTrackIndex(list.length, dailyMode, todayKey, dayOffset)
                  setYtState((prev) => ({
                    ...prev,
                    sourceKey,
                    meta: { ...prev.meta, index: idx, total: list.length },
                  }))
                  if (target.getPlaylistIndex() !== idx) {
                    if (data === 1 || autoPlay) {
                      target.playVideoAt(idx)
                    } else if (data === 5 && typeof target.cuePlaylist === 'function') {
                      target.cuePlaylist({ listType: 'playlist', list: src.playlistId, index: idx })
                    }
                  }
                }
              }

              // 1 === YT.PlayerState.PLAYING
              if (data === 1) {
                if (watchdogTimer !== null) {
                  window.clearTimeout(watchdogTimer)
                  watchdogTimer = null
                }
                const info = target.getVideoData?.()
                const list = src.kind === 'playlist' ? target.getPlaylist() : null
                setYtState({
                  sourceKey,
                  status: 'playing',
                  error: '',
                  meta: {
                    title: info?.title || undefined,
                    index: src.kind === 'playlist' ? target.getPlaylistIndex() : undefined,
                    total: Array.isArray(list) ? list.length : undefined,
                  },
                })
                onStartRef.current?.()
              }
            },
            onError: () => {
              if (cancelled) return
              if (watchdogTimer !== null) {
                window.clearTimeout(watchdogTimer)
                watchdogTimer = null
              }
              setYtState({
                sourceKey,
                status: 'error',
                error:
                  'Không phát được video/playlist này (kiểm tra playlist phải để Công khai hoặc Không công khai, không để Riêng tư, hoặc chủ video chặn nhúng).',
                meta: {},
              })
              onFailRef.current?.()
            },
          },
        }

        if (src.kind === 'video') {
          playerOptions.videoId = src.videoId
        }

        const player = new YT.Player(mountNode, playerOptions)

        playerRef.current = player
      })
      .catch((err) => {
        if (cancelled) return
        setYtState({
          sourceKey,
          status: 'error',
          error: err instanceof Error ? err.message : 'Không tải được YouTube Player.',
          meta: {},
        })
        if (autoPlay) onFailRef.current?.()
      })

    return () => {
      cancelled = true
      if (watchdogTimer !== null) window.clearTimeout(watchdogTimer)
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch {
          // Ignore destroy errors
        }
        playerRef.current = null
      }
    }
  }, [resolvedSource.source, sourceKey, dailyMode, todayKey, dayOffset, autoPlay, compact, volume])

  const activeYt = ytState.sourceKey === sourceKey ? ytState : null
  const ytStatus = activeYt?.status ?? (sourceKey ? 'loading' : 'idle')
  const ytError = activeYt?.error ?? ''
  const trackMeta = activeYt?.meta ?? {}

  // Direct HTML5 <audio> playback handling
  useEffect(() => {
    const src = resolvedSource.source
    if (src.kind !== 'audio' || !audioRef.current) return
    const el = audioRef.current
    el.volume = Math.min(1, Math.max(0, volume / 100))
    if (autoPlay) {
      el.play()
        .then(() => onStartRef.current?.())
        .catch(() => onFailRef.current?.())
    }
  }, [resolvedSource.source, autoPlay, volume])

  const src = resolvedSource.source

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
            <Music2 className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-sm font-medium text-zinc-900 dark:text-emerald-50">
              {trackMeta.title || resolvedSource.label}
            </div>
            <div className="truncate text-xs text-zinc-500 dark:text-emerald-200/60">
              {trackMeta.index !== undefined && trackMeta.total
                ? `Bài #${trackMeta.index + 1} / ${trackMeta.total} cho ngày ${todayKey}`
                : resolvedSource.sublabel}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {onRotateTrack && src.kind !== 'invalid' && (
            <button
              type="button"
              onClick={onRotateTrack}
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-950/15 px-2.5 py-1.5 text-xs font-medium text-zinc-700 transition hover:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-200 sm:flex-initial"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Đổi bài khác
            </button>
          )}
          {watchUrl && (
            <a
              href={watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300 sm:flex-initial"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Mở YouTube
            </a>
          )}
        </div>
      </div>

      {(src.kind === 'playlist' || src.kind === 'video') && (
        <div className="overflow-hidden rounded-xl border border-emerald-950/15 bg-black/90 dark:border-emerald-500/20">
          <div
            ref={containerRef}
            className="aspect-video max-h-[260px] w-full [&_iframe]:h-full [&_iframe]:w-full"
          />
          {ytStatus === 'loading' && (
            <div className="px-3 py-2 text-xs text-emerald-200/70">Đang kết nối YouTube Player...</div>
          )}
          {ytError && (
            <div className="border-t border-red-500/25 bg-red-950/50 px-3 py-2 text-xs text-red-200">
              {ytError}
            </div>
          )}
        </div>
      )}

      {src.kind === 'audio' && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-950/15 bg-white/70 p-2.5 dark:border-emerald-500/20 dark:bg-black/40">
          <Volume2 className="h-4 w-4 shrink-0 text-emerald-500" />
          <audio
            ref={audioRef}
            controls
            src={src.url}
            onPlay={() => onStartRef.current?.()}
            onError={() => onFailRef.current?.()}
            className="h-9 w-full"
          />
        </div>
      )}
    </div>
  )
}
