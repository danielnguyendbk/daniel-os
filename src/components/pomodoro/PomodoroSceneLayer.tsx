import type { PomodoroBackgroundPreset } from '../../types/os'
import { getPomodoroPresetMeta } from '../../utils/pomodoroThemes'

interface PomodoroSceneLayerProps {
  preset: PomodoroBackgroundPreset
  dimPercent: number
}

/**
 * Renders atmospheric layered scenery (celestial glow, mountain/skyline silhouettes,
 * soft ambient orbs) behind the Pomodoro stage without external image dependencies.
 */
export function PomodoroSceneLayer({ preset, dimPercent }: PomodoroSceneLayerProps) {
  const meta = getPomodoroPresetMeta(preset)
  const isCustomOrOled = preset === 'custom' || preset === 'oled'

  return (
    <>
      {!isCustomOrOled && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none">
          {/* Soft ambient celestial orb */}
          <div
            className="absolute -top-16 right-[12%] h-56 w-56 rounded-full opacity-35 blur-3xl sm:h-72 sm:w-72"
            style={{ backgroundColor: meta.accentColor }}
          />
          <div
            className="absolute -bottom-20 left-[8%] h-48 w-48 rounded-full opacity-20 blur-3xl"
            style={{ backgroundColor: meta.accentColor }}
          />

          {/* Subtle starfield dots for night/aurora/lofi */}
          {(preset === 'aurora' || preset === 'midnight' || preset === 'lofi') && (
            <svg
              viewBox="0 0 800 320"
              fill="none"
              aria-hidden="true"
              className="absolute inset-x-0 top-0 h-56 w-full opacity-45"
            >
              {[
                [65, 38, 1.3],
                [140, 74, 1],
                [215, 29, 1.6],
                [310, 56, 1.1],
                [395, 24, 1.4],
                [485, 68, 1],
                [560, 34, 1.8],
                [655, 62, 1.2],
                [735, 30, 1.5],
                [105, 118, 1],
                [275, 102, 1.2],
                [615, 108, 1.1],
              ].map(([cx, cy, r], i) => (
                <circle key={i} cx={cx} cy={cy} r={r} fill="white" fillOpacity="0.65" />
              ))}
            </svg>
          )}

          {/* Layered atmospheric horizon silhouette */}
          {preset === 'lofi' ? (
            // Cozy city skyline silhouette
            <svg
              viewBox="0 0 1200 220"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-32 w-full opacity-45 sm:h-40"
            >
              <path
                d="M0 220 V140 H60 V110 H120 V155 H175 V82 H245 V145 H310 V95 H380 V160 H440 V120 H515 V70 H595 V150 H660 V105 H735 V145 H810 V88 H885 V155 H950 V115 H1030 V140 H1100 V92 H1200 V220 Z"
                fill="rgba(8, 5, 16, 0.72)"
              />
              {/* Warm tiny window lights */}
              {[
                [195, 105],
                [212, 105],
                [535, 92],
                [555, 114],
                [830, 112],
                [1120, 115],
              ].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width="7" height="10" rx="1" fill="#fbbf24" fillOpacity="0.55" />
              ))}
            </svg>
          ) : (
            // Layered misty mountains
            <svg
              viewBox="0 0 1200 220"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-32 w-full opacity-55 sm:h-40"
            >
              <path
                d="M0 165 L140 95 L290 148 L460 72 L640 140 L820 82 L990 135 L1200 78 V220 H0 Z"
                fill="rgba(0, 0, 0, 0.35)"
              />
              <path
                d="M0 185 L180 128 L350 172 L550 108 L740 164 L940 112 L1200 156 V220 H0 Z"
                fill="rgba(0, 0, 0, 0.55)"
              />
            </svg>
          )}
        </div>
      )}

      {/* Adjustable scrim for text contrast */}
      <div
        className="pointer-events-none absolute inset-0 bg-black transition-opacity"
        style={{
          opacity:
            preset === 'custom'
              ? Math.min(0.88, Math.max(0.2, dimPercent / 100))
              : Math.min(0.7, Math.max(0.12, (dimPercent - 20) / 100)),
        }}
      />
    </>
  )
}

