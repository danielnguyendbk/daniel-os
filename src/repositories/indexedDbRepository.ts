import type { OSDataSnapshot } from '../types/os'
import { isValidOSSnapshot } from '../utils/validation'
import {
  createEmptySnapshot,
  createUserExamScheduleSeed,
  CURRENT_SCHEMA_VERSION,
} from './defaults'
import type { OSRepository } from './types'

const DB_NAME = 'daniel_os_db'
const STORE_NAME = 'os_snapshots'
const SNAPSHOT_KEY = 'primary_snapshot'
const LOCAL_STORAGE_KEY = 'daniel_os_snapshot_v1'
const EXAM_SEED_FLAG_KEY = 'daniel_os_exam_seed_hk1_2026_v1'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is unavailable'))
      return
    }
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'))
  })
}

async function idbGet(key: string): Promise<OSDataSnapshot | null> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const store = tx.objectStore(STORE_NAME)
    const req = store.get(key)
    req.onsuccess = () => resolve((req.result as OSDataSnapshot | undefined) ?? null)
    req.onerror = () => reject(req.error)
  })
}

async function idbSet(key: string, value: OSDataSnapshot): Promise<void> {
  const db = await openDatabase()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    const store = tx.objectStore(STORE_NAME)
    const req = store.put(value, key)
    req.onsuccess = () => resolve()
    req.onerror = () => reject(req.error)
  })
}

function hydrateWithDefaults(partial: Partial<OSDataSnapshot>): OSDataSnapshot {
  const empty = createEmptySnapshot()
  return {
    ...empty,
    ...partial,
    version: CURRENT_SCHEMA_VERSION,
    settings: {
      ...empty.settings,
      ...(partial.settings ?? {}),
    },
    careerProfile: {
      ...empty.careerProfile,
      ...(partial.careerProfile ?? {}),
    },
    alarm: {
      ...empty.alarm,
      ...(partial.alarm ?? {}),
      customTracks: Array.isArray(partial.alarm?.customTracks)
        ? partial.alarm.customTracks
        : empty.alarm.customTracks,
      daysOfWeek: Array.isArray(partial.alarm?.daysOfWeek)
        ? partial.alarm.daysOfWeek
        : empty.alarm.daysOfWeek,
    },
    pomodoro: {
      ...empty.pomodoro,
      ...(partial.pomodoro ?? {}),
    },
    pomodoroStats: Array.isArray(partial.pomodoroStats)
      ? partial.pomodoroStats
      : empty.pomodoroStats,
  }
}

function mergeById<T extends { id: string }>(existing: T[], incoming: T[]): T[] {
  const map = new Map<string, T>()
  for (const item of existing) map.set(item.id, item)
  for (const item of incoming) map.set(item.id, item)
  return Array.from(map.values())
}

/**
 * Primary MVP repository using IndexedDB with localStorage mirror/fallback.
 * Implements OSRepository so SupabaseRepository can replace it without UI changes.
 */
export class IndexedDbOSRepository implements OSRepository {
  readonly driverName = 'IndexedDB + LocalStorage Mirror'

  private async maybeApplyInitialExamSeed(snapshot: OSDataSnapshot): Promise<OSDataSnapshot> {
    try {
      const alreadyApplied = localStorage.getItem(EXAM_SEED_FLAG_KEY) === '1'
      if (alreadyApplied) return snapshot
      localStorage.setItem(EXAM_SEED_FLAG_KEY, '1')
    } catch {
      // Ignore storage error
    }

    if (snapshot.courses.length === 0 && snapshot.exams.length === 0) {
      const seed = createUserExamScheduleSeed()
      const updated: OSDataSnapshot = {
        ...snapshot,
        courses: seed.courses,
        exams: seed.exams,
      }
      await this.saveSnapshot(updated)
      return updated
    }
    return snapshot
  }

  async loadSnapshot(): Promise<OSDataSnapshot> {
    try {
      const fromIdb = await idbGet(SNAPSHOT_KEY)
      if (fromIdb && isValidOSSnapshot(fromIdb)) {
        return this.maybeApplyInitialExamSeed(hydrateWithDefaults(fromIdb))
      }
    } catch {
      // Fallback to localStorage below
    }

    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY)
      if (raw) {
        const parsed = JSON.parse(raw)
        if (isValidOSSnapshot(parsed)) {
          return this.maybeApplyInitialExamSeed(hydrateWithDefaults(parsed))
        }
      }
    } catch {
      // Ignore corrupt localStorage and initialize cleanly
    }

    const fresh = await this.maybeApplyInitialExamSeed(createEmptySnapshot())
    await this.saveSnapshot(fresh)
    return fresh
  }

  async saveSnapshot(snapshot: OSDataSnapshot): Promise<void> {
    const payload: OSDataSnapshot = {
      ...snapshot,
      version: CURRENT_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
    }

    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload))
    } catch {
      // Quota or private mode
    }

    try {
      await idbSet(SNAPSHOT_KEY, payload)
    } catch {
      // Fallback already written to localStorage
    }
  }

  async exportJson(): Promise<string> {
    const snapshot = await this.loadSnapshot()
    return JSON.stringify(
      {
        ...snapshot,
        exportedAt: new Date().toISOString(),
      },
      null,
      2,
    )
  }

  async importJson(raw: string, mode: 'replace' | 'merge'): Promise<OSDataSnapshot> {
    let parsed: unknown
    try {
      parsed = JSON.parse(raw)
    } catch {
      throw new Error('File JSON không hợp lệ (lỗi cú pháp).')
    }

    if (!isValidOSSnapshot(parsed)) {
      throw new Error('Cấu trúc dữ liệu JSON không đúng chuẩn DANIEL OS.')
    }

    const incoming = hydrateWithDefaults(parsed)
    if (mode === 'replace') {
      await this.saveSnapshot(incoming)
      return incoming
    }

    const current = await this.loadSnapshot()
    const merged: OSDataSnapshot = {
      ...current,
      exportedAt: new Date().toISOString(),
      settings: {
        ...current.settings,
        ...incoming.settings,
      },
      tasks: mergeById(current.tasks, incoming.tasks),
      resources: mergeById(current.resources, incoming.resources),
      ieltsGoals: incoming.ieltsGoals.length ? incoming.ieltsGoals : current.ieltsGoals,
      ieltsLogs: mergeById(current.ieltsLogs, incoming.ieltsLogs),
      ieltsTemplates: mergeById(current.ieltsTemplates, incoming.ieltsTemplates),
      courses: mergeById(current.courses, incoming.courses),
      exams: mergeById(current.exams, incoming.exams),
      assignments: mergeById(current.assignments, incoming.assignments),
      aiRoadmap: mergeById(current.aiRoadmap, incoming.aiRoadmap),
      aiProjects: mergeById(current.aiProjects, incoming.aiProjects),
      researchProjects: mergeById(current.researchProjects, incoming.researchProjects),
      careerProfile: {
        ...current.careerProfile,
        ...incoming.careerProfile,
      },
      applications: mergeById(current.applications, incoming.applications),
      habits: mergeById(current.habits, incoming.habits),
      healthLogs: mergeById(current.healthLogs, incoming.healthLogs),
      financeEntries: mergeById(current.financeEntries, incoming.financeEntries),
      alarm: {
        ...current.alarm,
        ...incoming.alarm,
        customTracks: mergeById(
          current.alarm?.customTracks ?? [],
          incoming.alarm?.customTracks ?? [],
        ),
      },
      pomodoro: {
        ...current.pomodoro,
        ...(incoming.pomodoro ?? {}),
      },
      pomodoroStats: mergeById(current.pomodoroStats ?? [], incoming.pomodoroStats ?? []),
    }

    await this.saveSnapshot(merged)
    return merged
  }

  async reset(): Promise<OSDataSnapshot> {
    try {
      localStorage.setItem(EXAM_SEED_FLAG_KEY, '1')
    } catch {
      // Ignore storage error
    }
    const empty = createEmptySnapshot()
    await this.saveSnapshot(empty)
    return empty
  }
}

export const osRepository: OSRepository = new IndexedDbOSRepository()

