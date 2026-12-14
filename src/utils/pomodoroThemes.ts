import type { CSSProperties } from 'react'
import type { PomodoroBackgroundPreset } from '../types/os'

export interface BackgroundPresetMeta {
  id: Exclude<PomodoroBackgroundPreset, 'custom'>
  label: string
  subtitle: string
  swatchClass: string
  accentColor: string
  backgroundStyle: CSSProperties
}

export const POMODORO_BACKGROUND_PRESETS: BackgroundPresetMeta[] = [
  {
    id: 'emerald',
    label: 'Emerald Mist',
    subtitle: 'Rừng ngọc tĩnh lặng',
    swatchClass: 'from-emerald-700 via-teal-950 to-[#040a07]',
    accentColor: '#34d399',
    backgroundStyle: {
      background:
        'radial-gradient(ellipse 80% 55% at 50% 0%, rgba(16, 185, 129, 0.34), transparent 65%), radial-gradient(circle at 85% 85%, rgba(20, 184, 166, 0.24), transparent 55%), linear-gradient(155deg, #062118 0%, #030907 100%)',
    },
  },
  {
    id: 'aurora',
    label: 'Aurora Night',
    subtitle: 'Cực quang Bắc Âu',
    swatchClass: 'from-cyan-500 via-indigo-900 to-[#060814]',
    accentColor: '#38bdf8',
    backgroundStyle: {
      background:
        'radial-gradient(ellipse 90% 50% at 25% 10%, rgba(45, 212, 191, 0.34), transparent 60%), radial-gradient(ellipse 70% 50% at 80% 25%, rgba(129, 140, 248, 0.32), transparent 60%), linear-gradient(165deg, #071324 0%, #040610 100%)',
    },
  },
  {
    id: 'lofi',
    label: 'Lo-fi Study',
    subtitle: 'Phòng học đêm ấm',
    swatchClass: 'from-fuchsia-800 via-violet-950 to-[#090612]',
    accentColor: '#c084fc',
    backgroundStyle: {
      background:
        'radial-gradient(circle at 20% 25%, rgba(192, 132, 252, 0.28), transparent 52%), radial-gradient(circle at 82% 75%, rgba(251, 146, 60, 0.26), transparent 55%), linear-gradient(155deg, #1b0f2c 0%, #090611 100%)',
    },
  },
  {
    id: 'amber',
    label: 'Kyoto Dusk',
    subtitle: 'Hoàng hôn hổ phách',
    swatchClass: 'from-amber-600 via-orange-950 to-[#0c0705]',
    accentColor: '#fbbf24',
    backgroundStyle: {
      background:
        'radial-gradient(circle at 75% 18%, rgba(251, 191, 36, 0.34), transparent 50%), radial-gradient(circle at 20% 85%, rgba(234, 88, 12, 0.28), transparent 55%), linear-gradient(155deg, #271309 0%, #0a0605 100%)',
    },
  },
  {
    id: 'midnight',
    label: 'Midnight Rain',
    subtitle: 'Đêm mưa tập trung',
    swatchClass: 'from-sky-700 via-slate-900 to-[#040711]',
    accentColor: '#60a5fa',
    backgroundStyle: {
      background:
        'radial-gradient(circle at 30% 15%, rgba(59, 130, 246, 0.3), transparent 52%), radial-gradient(circle at 80% 85%, rgba(99, 102, 241, 0.25), transparent 55%), linear-gradient(160deg, #0a1228 0%, #040710 100%)',
    },
  },
  {
    id: 'forest',
    label: 'Pine Peaks',
    subtitle: 'Đỉnh núi sương mù',
    swatchClass: 'from-emerald-800 via-green-950 to-[#040806]',
    accentColor: '#4ade80',
    backgroundStyle: {
      background:
        'radial-gradient(circle at 50% 12%, rgba(74, 222, 128, 0.25), transparent 52%), radial-gradient(circle at 18% 82%, rgba(16, 185, 129, 0.2), transparent 50%), linear-gradient(165deg, #081c11 0%, #040906 100%)',
    },
  },
  {
    id: 'oled',
    label: 'Pure OLED',
    subtitle: 'Đen tối giản',
    swatchClass: 'from-zinc-800 via-zinc-950 to-black',
    accentColor: '#34d399',
    backgroundStyle: {
      background: 'radial-gradient(circle at 50% 25%, rgba(255,255,255,0.05), transparent 50%), #020303',
    },
  },
]

export function getPomodoroPresetMeta(preset: PomodoroBackgroundPreset): BackgroundPresetMeta {
  return (
    POMODORO_BACKGROUND_PRESETS.find((p) => p.id === preset) ?? POMODORO_BACKGROUND_PRESETS[0]
  )
}

export function getPomodoroBackgroundStyle(
  preset: PomodoroBackgroundPreset,
  customUrl: string,
): CSSProperties {
  if (preset === 'custom' && customUrl.trim()) {
    const safeUrl = customUrl.trim().replace(/"/g, '%22')
    return {
      backgroundImage: `url("${safeUrl}")`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    }
  }
  return getPomodoroPresetMeta(preset).backgroundStyle
}

export interface StretchExercise {
  id: string
  title: string
  durationSec: number
  instruction: string
}

export const BACK_STRETCH_EXERCISES: StretchExercise[] = [
  {
    id: 'chest-opener',
    title: 'Đứng dậy vươn vai & mở ngực',
    durationSec: 30,
    instruction: 'Đứng thẳng, đan hai tay sau lưng rồi ưỡn nhẹ ngực về trước, hít sâu.',
  },
  {
    id: 'side-bend',
    title: 'Nghiêng lườn giãn thắt lưng',
    durationSec: 40,
    instruction: 'Giơ 1 tay qua đầu và nghiêng nhẹ sang bên đối diện (20 giây mỗi bên).',
  },
  {
    id: 'hip-flexor',
    title: 'Giãn cơ gập hông (Hip Flexor)',
    durationSec: 45,
    instruction: 'Bước 1 chân lên trước kiểu chùng nhẹ, đẩy hông tới trước để giảm áp lực thắt lưng.',
  },
  {
    id: 'neck-eyes',
    title: 'Thả lỏng cổ & nhìn xa 6m (20-20-20)',
    durationSec: 30,
    instruction: 'Nghiêng cổ nhẹ trái/phải, nhìn ra cửa sổ hoặc vật ở xa và uống một ngụm nước.',
  },
]

/**
 * Compresses an uploaded image file to a lightweight JPEG data URL so localStorage never overflows.
 */
export function compressImageToDataUrl(file: File, maxWidth = 1280, quality = 0.76): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Không đọc được file ảnh.'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('File không phải ảnh hợp lệ.'))
      img.onload = () => {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const w = Math.max(1, Math.round(img.width * scale))
        const h = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('Trình duyệt không hỗ trợ xử lý ảnh.'))
          return
        }
        ctx.drawImage(img, 0, 0, w, h)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = String(reader.result)
    }
    reader.readAsDataURL(file)
  })
}

export function formatTimerMMSS(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}
