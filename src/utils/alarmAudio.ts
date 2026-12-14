/**
 * Zero-dependency Web Audio morning chime synthesizer.
 * Works 100% offline as fallback alarm audio or preview tone.
 */

class AlarmAudioEngine {
  private ctx: AudioContext | null = null
  private loopTimer: number | null = null
  private isPlaying = false

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return null
    if (!this.ctx) {
      this.ctx = new AudioCtx()
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => undefined)
    }
    return this.ctx
  }

  /**
   * Call during a user gesture (e.g. clicking "Arm Bedside Mode" or "Test")
   * so mobile browsers allow audio playback later when the alarm fires.
   */
  unlock(): boolean {
    const ctx = this.ensureContext()
    if (!ctx) return false
    try {
      const buffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
      return true
    } catch {
      return false
    }
  }

  private playTone(freq: number, startOffsetSec: number, durationSec: number, gainLevel: number) {
    const ctx = this.ensureContext()
    if (!ctx) return

    const now = ctx.currentTime + startOffsetSec
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()

    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now)

    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(Math.max(0.01, gainLevel), now + 0.04)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)

    osc.connect(gain)
    gain.connect(ctx.destination)

    osc.start(now)
    osc.stop(now + durationSec + 0.02)
  }

  playPreview(volumePercent: number = 70) {
    this.unlock()
    const level = Math.min(0.6, Math.max(0.05, (volumePercent / 100) * 0.45))
    // Gentle C-major pentatonic chime: C5 - E5 - G5 - C6
    this.playTone(523.25, 0.0, 0.35, level)
    this.playTone(659.25, 0.16, 0.35, level)
    this.playTone(783.99, 0.32, 0.45, level)
    this.playTone(1046.5, 0.5, 0.65, level)
  }

  playPostureCue(volumePercent: number = 65) {
    this.unlock()
    const level = Math.min(0.45, Math.max(0.05, (volumePercent / 100) * 0.32))
    // Subtle 2-note reminder: G5 - B5
    this.playTone(783.99, 0.0, 0.25, level)
    this.playTone(987.77, 0.18, 0.38, level)
  }

  playBreakDoneCue(volumePercent: number = 70) {
    this.unlock()
    const level = Math.min(0.55, Math.max(0.05, (volumePercent / 100) * 0.4))
    // Crisp 3-note return chime: A4 - C#5 - E5
    this.playTone(440.0, 0.0, 0.25, level)
    this.playTone(554.37, 0.15, 0.25, level)
    this.playTone(659.25, 0.3, 0.45, level)
  }

  startChime(volumePercent: number = 85) {
    if (this.isPlaying) return
    this.isPlaying = true
    this.unlock()

    let cycle = 0
    const playPhrase = () => {
      if (!this.isPlaying) return
      // Gradually escalate intensity over first 5 cycles
      const ramp = Math.min(1, 0.45 + cycle * 0.15)
      const level = Math.min(0.75, Math.max(0.08, (volumePercent / 100) * 0.55 * ramp))
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]
      notes.forEach((freq, idx) => {
        this.playTone(freq, idx * 0.22, 0.42, level)
      })
      cycle += 1
    }

    playPhrase()
    this.loopTimer = window.setInterval(playPhrase, 2400)
  }

  stopChime() {
    this.isPlaying = false
    if (this.loopTimer !== null) {
      window.clearInterval(this.loopTimer)
      this.loopTimer = null
    }
  }
}

export const alarmAudioEngine = new AlarmAudioEngine()

