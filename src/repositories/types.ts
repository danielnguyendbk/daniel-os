import type { OSDataSnapshot } from '../types/os'

export interface OSRepository {
  readonly driverName: string
  loadSnapshot(): Promise<OSDataSnapshot>
  saveSnapshot(snapshot: OSDataSnapshot): Promise<void>
  exportJson(): Promise<string>
  importJson(raw: string, mode: 'replace' | 'merge'): Promise<OSDataSnapshot>
  reset(): Promise<OSDataSnapshot>
}

