import type { PomodoroPhase } from '../../types/os'
import { formatTimerMMSS } from '../../utils/pomodoroThemes'

interface PomodoroOrbitalClockProps {
  phase: PomodoroPhase
  remainingMs: number
  totalMs: number
  running: boolean
  targetEndMs?: number | null
  accentColor: string
  cyclesCompleted: number
  cyclesBeforeLongBreak: number
  large?: boolean
}

export function PomodoroOrbitalClock({
  phase,
  remainingMs,
  totalMs,
  running,
  targetEndMs,
  accentColor,
  cyclesCompleted,
  cyclesBeforeLongBreak,
  large = false,
}: PomodoroOrbitalClockProps) {
  const safeTotal = Math.max(1, totalMs)
  const progress = Math.min(1, Math.max(0, (safeTotal - remainingMs) / safeTotal))

  const size = large ? 280 : 232
  const strokeWidth = large ? 8 : 7
  const radius = (size - strokeWidth * 2) / 2
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progress)

  const ringColor = phase === 'focus' ? accentColor : '#fbbf24'
  const phaseLabel =
    phase === 'focus'
      ? 'TẬP TRUNG'
      : phase === 'short_break'
        ? 'ĐỨNG NGHỈ NGẮN'
        : 'NGHỈ DÀI'

  const endTimeText =
    running && targetEndMs
      ? new Date(targetEndMs).toLocaleTimeString('vi-VN', {
          hour: '2-digit',
          minute: '2-digit',
          hour12: false,
        })
      : null

  const totalDots = Math.max(2, Math.min(6, cyclesBeforeLongBreak))
  const filledInCycle = cyclesCompleted % totalDots

  return (
    <div className="relative mx-auto flex items-center justify-center select-none">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="max-w-full -rotate-90 drop-shadow-[0_0_24px_rgba(0,0,0,0.45)]"
      >
        {/* Subtle outer track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="rgba(0, 0, 0, 0.28)"
          stroke="rgba(255, 255, 255, 0.12)"
          strokeWidth={strokeWidth}
        />
        {/* Active glowing progress arc */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={ringColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 450ms linear, stroke 300ms ease',
            filter: `drop-shadow(0 0 10px ${ringColor}88)`,
          }}
        />
      </svg>

      {/* Center Readout */}
      <div className="absolute inset-0 flex flex-col items-center justify-center px-4 text-center">
        <span
          className="mb-1 text-[10px] font-semibold tracking-[0.2em] uppercase"
          style={{ color: ringColor }}
        >
          {phaseLabel}
        </span>

        <div
          className={`font-mono-num font-bold tracking-tight text-white ${
            large ? 'text-5xl sm:text-6xl' : 'text-4xl sm:text-5xl'
          }`}
        >
          {formatTimerMMSS(remainingMs)}
        </div>

        {/* Cycle Dots */}
        <div className="mt-2.5 flex items-center gap-1.5" title="Tiến độ chu kỳ nghỉ dài">
          {Array.from({ length: totalDots }).map((_, i) => {
            const done = i < filledInCycle
            const current = i === filledInCycle && phase === 'focus' && running
            return (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${
                  done
                    ? 'w-3'
                    : current
                      ? 'w-3 animate-pulse'
                      : 'w-1.5 bg-white/25'
                }`}
                style={done || current ? { backgroundColor: ringColor } : undefined}
              />
            )
          })}
        </div>

        <div className="mt-1.5 min-h-[16px] text-[11px] text-white/60">
          {endTimeText
            ? phase === 'focus'
              ? `Nghỉ lúc ${endTimeText}`
              : `Xong lúc ${endTimeText}`
            : phase === 'focus'
              ? 'Sẵn sàng vào phiên'
              : 'Thư giãn cột sống'}
        </div>
      </div>
    </div>
  )
}
