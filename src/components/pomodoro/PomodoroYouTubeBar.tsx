import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, Headphones, Pause, Play } from 'lucide-react'
import {
  buildYouTubeWatchUrl,
  loadYouTubeIframeApi,
  parseMediaSource,
  type YTPlayerInstance,
} from '../../utils/youtube'

interface PomodoroYouTubeBarProps {
  youtubeUrl: string
  volume: number
  isBreakPhase: boolean
  isRunningFocus: boolean
  onSaveUrl?: (nextUrl: string) => void
  compact?: boolean
}

export function PomodoroYouTubeBar({
  youtubeUrl,
  volume,
  isBreakPhase,
  isRunningFocus,
  onSaveUrl,
  compact = false,
}: PomodoroYouTubeBarProps) {
  const [draftOverride, setDraftOverride] = useState<string | null>(null)
  const draft = draftOverride ?? youtubeUrl
  const [showVideo, setShowVideo] = useState(false)
  const [editingLink, setEditingLink] = useState(() => !youtubeUrl.trim())
  const containerRef = useRef<HTMLDivElement>(null)
  const playerRef = useRef<YTPlayerInstance | null>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const [statusState, setStatusState] = useState<{
    key: string
    playing: boolean
    title: string
    error: string
  }>({
    key: '',
    playing: false,
    title: '',
    error: '',
  })

  const parsed = useMemo(() => parseMediaSource(youtubeUrl), [youtubeUrl])
  const watchUrl = useMemo(() => buildYouTubeWatchUrl(parsed), [parsed])
  const sourceKey =
    parsed.kind === 'playlist'
      ? `pl:${parsed.playlistId}`
      : parsed.kind === 'video'
        ? `vid:${parsed.videoId}`
        : parsed.kind === 'audio'
          ? `aud:${parsed.url}`
          : ''

  // Sync volume
  useEffect(() => {
    if (playerRef.current) {
      try {
        playerRef.current.setVolume(volume)
      } catch {
        // Ignore
      }
    }
    if (audioRef.current) {
      audioRef.current.volume = Math.min(1, Math.max(0, volume / 100))
    }
  }, [volume])

  // Auto-pause focus music when Break begins so silence cues you to stand up
  useEffect(() => {
    if (!isBreakPhase) return
    if (playerRef.current) {
      try {
        playerRef.current.pauseVideo()
      } catch {
        // Ignore
      }
    }
    if (audioRef.current && !audioRef.current.paused) {
      audioRef.current.pause()
    }
  }, [isBreakPhase])

  // Mount YouTube IFrame Player when URL is a YouTube video or playlist
  useEffect(() => {
    if ((parsed.kind !== 'playlist' && parsed.kind !== 'video') || !sourceKey) {
      return
    }

    let cancelled = false

    loadYouTubeIframeApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return
        containerRef.current.innerHTML = ''
        const mountNode = document.createElement('div')
        containerRef.current.appendChild(mountNode)

        const playerVars: Record<string, string | number> = {
          autoplay: 0,
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        }
        if (parsed.kind === 'playlist') {
          playerVars.listType = 'playlist'
          playerVars.list = parsed.playlistId
        }

        const options: {
          height?: string | number
          width?: string | number
          videoId?: string
          playerVars?: Record<string, string | number>
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void
            onStateChange?: (event: { data: number; target: YTPlayerInstance }) => void
            onError?: () => void
          }
        } = {
          width: '100%',
          height: compact ? 150 : 180,
          playerVars,
          events: {
            onReady: ({ target }) => {
              if (cancelled) return
              try {
                target.setVolume(volume)
              } catch {
                // Ignore
              }
              setStatusState({ key: sourceKey, playing: false, title: '', error: '' })
            },
            onStateChange: ({ data, target }) => {
              if (cancelled) return
              const info = target.getVideoData?.()
              setStatusState({
                key: sourceKey,
                playing: data === 1,
                title: info?.title || '',
                error: '',
              })
            },
            onError: () => {
              if (cancelled) return
              setStatusState({
                key: sourceKey,
                playing: false,
                title: '',
                error:
                  'Không phát được link YouTube này (kiểm tra link công khai/không công khai hoặc video cho phép nhúng).',
              })
            },
          },
        }

        if (parsed.kind === 'video') {
          options.videoId = parsed.videoId
        }

        playerRef.current = new YT.Player(mountNode, options)
      })
      .catch((err) => {
        if (cancelled) return
        setStatusState({
          key: sourceKey,
          playing: false,
          title: '',
          error: err instanceof Error ? err.message : 'Không tải được YouTube Player.',
        })
      })

    return () => {
      cancelled = true
      if (playerRef.current) {
        try {
          playerRef.current.destroy()
        } catch {
          // Ignore
        }
        playerRef.current = null
      }
    }
  }, [parsed, sourceKey, compact, volume])

  const currentStatus =
    statusState.key === sourceKey ? statusState : { playing: false, title: '', error: '' }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = draft.trim()
    onSaveUrl?.(clean)
    setDraftOverride(null)
    if (clean) setEditingLink(false)
  }

  const togglePlay = () => {
    if (parsed.kind === 'audio' && audioRef.current) {
      if (audioRef.current.paused) {
        audioRef.current.play().catch(() => undefined)
      } else {
        audioRef.current.pause()
      }
      return
    }
    if (playerRef.current) {
      try {
        if (currentStatus.playing) {
          playerRef.current.pauseVideo()
        } else {
          playerRef.current.playVideo()
        }
      } catch {
        // Ignore
      }
    }
  }

  return (
    <div className="space-y-2.5 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${
              currentStatus.playing
                ? 'border-emerald-400/50 bg-emerald-400/20 text-emerald-300'
                : 'border-white/15 bg-white/10 text-white/75'
            }`}
          >
            <Headphones className="h-4 w-4" />
          </div>
          <div className="min-w-0">
            <div className="truncate text-xs font-semibold text-white">
              {sourceKey
                ? currentStatus.title ||
                  (parsed.kind === 'playlist'
                    ? 'YouTube Playlist Focus'
                    : parsed.kind === 'video'
                      ? 'Nhạc YouTube Focus'
                      : 'Audio Focus')
                : 'Âm thanh Focus (YouTube / MP3)'}
            </div>
            <div className="truncate text-[11px] text-white/60">
              {isBreakPhase
                ? 'Đã tự tạm dừng để bạn đứng dậy'
                : currentStatus.playing
                  ? 'Đang phát nền...'
                  : isRunningFocus
                    ? 'Bấm Phát để nghe cùng phiên Focus'
                    : 'Tự dừng nhạc khi hết giờ ngồi'}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {sourceKey && (
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white text-zinc-950 shadow-xs transition hover:bg-emerald-300"
              title={currentStatus.playing ? 'Tạm dừng nhạc' : 'Phát nhạc'}
            >
              {currentStatus.playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}
          {(parsed.kind === 'playlist' || parsed.kind === 'video') && (
            <button
              type="button"
              onClick={() => setShowVideo((v) => !v)}
              title={showVideo ? 'Thu gọn khung video' : 'Hiện khung video'}
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/15 bg-white/10 px-2 text-[11px] text-white/80 hover:bg-white/20"
            >
              {showVideo ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          )}
          {onSaveUrl && sourceKey && (
            <button
              type="button"
              onClick={() => setEditingLink((e) => !e)}
              className="rounded-xl border border-white/15 bg-white/10 px-2.5 py-1.5 text-[11px] font-medium text-white/80 hover:bg-white/20"
            >
              Đổi link
            </button>
          )}
        </div>
      </div>

      {onSaveUrl && (editingLink || !sourceKey) && (
        <form onSubmit={handleSave} className="flex flex-col gap-2 sm:flex-row">
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraftOverride(e.target.value)}
            placeholder="Dán link YouTube Lo-fi, Playlist hoặc MP3..."
            className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/45 px-3 py-2 text-xs text-white placeholder:text-white/40 focus:border-emerald-400 focus:outline-none"
          />
          <button
            type="submit"
            className="shrink-0 rounded-xl bg-emerald-400 px-3.5 py-2 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-300"
          >
            Gắn nhạc
          </button>
        </form>
      )}

      {/* Keep YouTube iframe mounted when sourceKey exists; collapse visually via h-0 when user prefers minimal audio bar */}
      {(parsed.kind === 'playlist' || parsed.kind === 'video') && (
        <div
          className={`overflow-hidden rounded-xl border border-white/10 bg-black transition-all ${
            showVideo ? 'mt-1 block' : 'pointer-events-none h-0 border-0 opacity-0'
          }`}
        >
          <div
            ref={containerRef}
            className="aspect-video max-h-[190px] w-full [&_iframe]:h-full [&_iframe]:w-full"
          />
          {watchUrl && showVideo && (
            <div className="flex justify-end border-t border-white/10 bg-black/80 px-2.5 py-1.5">
              <a
                href={watchUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] text-emerald-300 hover:underline"
              >
                <ExternalLink className="h-3 w-3" />
                Mở trên YouTube
              </a>
            </div>
          )}
        </div>
      )}

      {parsed.kind === 'audio' && (
        <audio ref={audioRef} controls src={parsed.url} className="h-9 w-full" />
      )}

      {currentStatus.error && <p className="text-[11px] text-red-300">{currentStatus.error}</p>}
    </div>
  )
}
