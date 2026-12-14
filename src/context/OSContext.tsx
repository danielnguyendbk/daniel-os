import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { createEmptySnapshot, createSandboxSnapshot } from '../repositories/defaults'
import { osRepository } from '../repositories/indexedDbRepository'
import { GeminiAssistantProvider } from '../services/daniel/geminiAdapter'
import { ruleBasedDanielProvider } from '../services/daniel/ruleEngine'
import type { DanielBriefing } from '../services/daniel/types'
import type {
  AIProjectItem,
  AITrackItem,
  AlarmConfig,
  AlarmTrack,
  AssignmentItem,
  CareerProfile,
  CourseItem,
  ExamItem,
  FinanceEntry,
  HealthLog,
  IELTSPracticeLog,
  IELTSSkill,
  IELTSSkillGoal,
  IELTSTemplate,
  JobApplication,
  ModuleId,
  OSDataSnapshot,
  PomodoroConfig,
  PomodoroPhase,
  ResearchProject,
  ResourceItem,
  TaskItem,
  TaskStatus,
  ThemeMode,
  UserSettings,
} from '../types/os'
import { alarmAudioEngine } from '../utils/alarmAudio'
import { createId, nextRecurrenceDeadline, toLocalDateKey } from '../utils/date'
import { sendDesktopNotification } from '../utils/notifications'
import { formatTimerMMSS } from '../utils/pomodoroThemes'
import { decodeAlarmSyncPayload } from '../utils/youtube'
import { normalizeUrl } from '../utils/validation'

interface OSContextValue {
  snapshot: OSDataSnapshot
  briefing: DanielBriefing | null
  isLoaded: boolean
  activeModule: ModuleId
  setActiveModule: (module: ModuleId) => void
  vaultCategoryFilter: string
  setVaultCategoryFilter: (category: string) => void
  openVaultCategory: (category: string) => void
  commandPaletteOpen: boolean
  setCommandPaletteOpen: (open: boolean) => void
  assistantDrawerOpen: boolean
  setAssistantDrawerOpen: (open: boolean) => void
  resourceLinkerTarget: {
    title: string
    linkedIds: string[]
    defaultCategory?: string
    onSave: (ids: string[]) => void
  } | null
  openResourceLinker: (config: {
    title: string
    linkedIds: string[]
    defaultCategory?: string
    onSave: (ids: string[]) => void
  }) => void
  closeResourceLinker: () => void

  // Settings & System
  updateSettings: (patch: Partial<UserSettings>) => void
  toggleTheme: () => void
  setTheme: (theme: ThemeMode) => void
  toggleSidebar: () => void
  exportWorkspaceJson: () => Promise<string>
  importWorkspaceJson: (raw: string, mode: 'replace' | 'merge') => Promise<void>
  resetWorkspace: () => Promise<void>
  loadSandboxData: () => Promise<void>

  // Universal Resource Manager
  addResource: (input: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt'>) => ResourceItem
  updateResource: (id: string, patch: Partial<Omit<ResourceItem, 'id' | 'createdAt'>>) => void
  deleteResource: (id: string) => void
  togglePinResource: (id: string) => void

  // Task Manager
  addTask: (input: Omit<TaskItem, 'id' | 'createdAt' | 'completedAt'>) => TaskItem
  updateTask: (id: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => void
  setTaskStatus: (id: string, status: TaskStatus) => void
  deleteTask: (id: string) => void

  // IELTS Hub
  updateIeltsGoal: (skill: IELTSSkill, patch: Partial<IELTSSkillGoal>) => void
  addIeltsLog: (input: Omit<IELTSPracticeLog, 'id'>) => void
  deleteIeltsLog: (id: string) => void
  addIeltsTemplate: (input: Omit<IELTSTemplate, 'id'>) => void
  updateIeltsTemplate: (id: string, patch: Partial<Omit<IELTSTemplate, 'id'>>) => void
  deleteIeltsTemplate: (id: string) => void

  // University Hub
  addCourse: (input: Omit<CourseItem, 'id'>) => void
  updateCourse: (id: string, patch: Partial<Omit<CourseItem, 'id'>>) => void
  deleteCourse: (id: string) => void
  addExam: (input: Omit<ExamItem, 'id'>) => void
  updateExam: (id: string, patch: Partial<Omit<ExamItem, 'id'>>) => void
  deleteExam: (id: string) => void
  addAssignment: (input: Omit<AssignmentItem, 'id'>) => void
  updateAssignment: (id: string, patch: Partial<Omit<AssignmentItem, 'id'>>) => void
  deleteAssignment: (id: string) => void

  // Modular Hubs
  addAiTrackItem: (input: Omit<AITrackItem, 'id'>) => void
  toggleAiTrackItem: (id: string) => void
  deleteAiTrackItem: (id: string) => void
  addAiProject: (input: Omit<AIProjectItem, 'id'>) => void
  updateAiProject: (id: string, patch: Partial<Omit<AIProjectItem, 'id'>>) => void
  deleteAiProject: (id: string) => void
  addResearchProject: (input: Omit<ResearchProject, 'id'>) => void
  updateResearchProject: (id: string, patch: Partial<Omit<ResearchProject, 'id'>>) => void
  deleteResearchProject: (id: string) => void
  updateCareerProfile: (patch: Partial<CareerProfile>) => void
  addJobApplication: (input: Omit<JobApplication, 'id'>) => void
  updateJobApplication: (id: string, patch: Partial<Omit<JobApplication, 'id'>>) => void
  deleteJobApplication: (id: string) => void
  addHabit: (name: string, targetPerWeek: number) => void
  toggleHabitDate: (id: string, dateKey?: string) => void
  deleteHabit: (id: string) => void
  addHealthLog: (input: Omit<HealthLog, 'id'>) => void
  deleteHealthLog: (id: string) => void
  addFinanceEntry: (input: Omit<FinanceEntry, 'id'>) => void
  deleteFinanceEntry: (id: string) => void

  // Alarm & Daily Music
  alarmRinging: boolean
  alarmSnoozedUntil: number | null
  bedsideMode: boolean
  setBedsideMode: (open: boolean) => void
  pendingAlarmSync: Partial<AlarmConfig> | null
  applyPendingAlarmSync: () => void
  dismissPendingAlarmSync: () => void
  updateAlarm: (patch: Partial<AlarmConfig>) => void
  addAlarmTrack: (title: string, url: string) => void
  deleteAlarmTrack: (id: string) => void
  triggerAlarmNow: () => void
  dismissAlarm: () => void
  snoozeAlarm: () => void

  // Pomodoro & Posture Care
  pomodoroPhase: PomodoroPhase
  pomodoroRunning: boolean
  pomodoroRemainingMs: number
  pomodoroTargetEndMs: number | null
  pomodoroCyclesCompleted: number
  pomodoroSitMinutes: number
  pomodoroBreakOverlayOpen: boolean
  pomodoroFullscreen: boolean
  pomodoroSnoozeUsed: boolean
  pomodoroMidAlertActive: boolean
  dismissPomodoroMidAlert: () => void
  setPomodoroFullscreen: (open: boolean) => void
  updatePomodoro: (patch: Partial<PomodoroConfig>) => void
  startPomodoro: () => void
  pausePomodoro: () => void
  resetPomodoro: () => void
  switchPomodoroPhase: (phase: PomodoroPhase) => void
  completeStretchBreak: () => void
  extendSitByTwoMinutes: () => void
  skipPomodoroBreak: () => void
  setPomodoroBackComfort: (score: number) => void
  openPomodoroBreakOverlay: () => void
  testPomodoroNotification: () => Promise<boolean>
}

const OSContext = createContext<OSContextValue | null>(null)

export function OSProvider({ children }: { children: React.ReactNode }) {
  const [snapshot, setSnapshot] = useState<OSDataSnapshot>(() => createEmptySnapshot())
  const [isLoaded, setIsLoaded] = useState(false)
  const [briefing, setBriefing] = useState<DanielBriefing | null>(null)
  const [activeModule, setActiveModule] = useState<ModuleId>(() => {
    if (typeof window === 'undefined') return 'command'
    const params = new URLSearchParams(window.location.search)
    if (params.get('morning') === '1' || params.get('module') === 'alarm' || params.get('syncAlarm')) {
      return 'alarm'
    }
    if (params.get('module') === 'health') {
      return 'health'
    }
    return 'command'
  })
  const [vaultCategoryFilter, setVaultCategoryFilter] = useState<string>('all')
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false)
  const [assistantDrawerOpen, setAssistantDrawerOpen] = useState(false)
  const [resourceLinkerTarget, setResourceLinkerTarget] = useState<OSContextValue['resourceLinkerTarget']>(null)
  const [alarmRinging, setAlarmRinging] = useState(false)
  const [alarmSnoozedUntil, setAlarmSnoozedUntil] = useState<number | null>(null)
  const [bedsideMode, setBedsideMode] = useState(false)
  const [pendingAlarmSync, setPendingAlarmSync] = useState<Partial<AlarmConfig> | null>(() => {
    if (typeof window === 'undefined') return null
    const token = new URLSearchParams(window.location.search).get('syncAlarm')
    return token ? decodeAlarmSyncPayload(token) : null
  })
  const [pomodoroState, setPomodoroState] = useState<{
    phase: PomodoroPhase
    running: boolean
    remainingMs: number
    targetEndMs: number | null
    cyclesCompleted: number
    sitMs: number
    midCueFired: boolean
    midAlertActive: boolean
    breakOverlayOpen: boolean
    fullscreen: boolean
    snoozeUsed: boolean
    sitAlertFired: boolean
  }>({
    phase: 'focus',
    running: false,
    remainingMs: 45 * 60_000,
    targetEndMs: null,
    cyclesCompleted: 0,
    sitMs: 0,
    midCueFired: false,
    midAlertActive: false,
    breakOverlayOpen: false,
    fullscreen: false,
    snoozeUsed: false,
    sitAlertFired: false,
  })

  // Initial load from IndexedDB/localStorage repository
  useEffect(() => {
    let active = true
    osRepository.loadSnapshot().then((loaded) => {
      if (!active) return
      setSnapshot(loaded)
      setIsLoaded(true)
      setPomodoroState((prev) =>
        prev.running
          ? prev
          : {
              ...prev,
              remainingMs: Math.max(1, loaded.pomodoro.focusMinutes) * 60_000,
            },
      )
    })
    return () => {
      active = false
    }
  }, [])

  // Sync theme class on <html>
  useEffect(() => {
    const root = document.documentElement
    if (snapshot.settings.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [snapshot.settings.theme])

  // Persist snapshot changes & recompute Daniel Assistant briefing
  useEffect(() => {
    if (!isLoaded) return
    osRepository.saveSnapshot(snapshot)
  }, [snapshot, isLoaded])

  useEffect(() => {
    let cancelled = false
    const provider =
      snapshot.settings.aiProvider === 'gemini'
        ? new GeminiAssistantProvider()
        : ruleBasedDanielProvider

    provider.generateBriefing(snapshot).then((result) => {
      if (!cancelled) setBriefing(result)
    })
    return () => {
      cancelled = true
    }
  }, [snapshot])

  // Global Cmd/Ctrl + K shortcut
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandPaletteOpen((prev) => !prev)
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  const mutate = useCallback((updater: (prev: OSDataSnapshot) => OSDataSnapshot) => {
    setSnapshot((prev) => updater(prev))
  }, [])

  const updateSettings = useCallback(
    (patch: Partial<UserSettings>) => {
      mutate((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...patch },
      }))
    },
    [mutate],
  )

  const toggleTheme = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        theme: prev.settings.theme === 'dark' ? 'light' : 'dark',
      },
    }))
  }, [mutate])

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      updateSettings({ theme })
    },
    [updateSettings],
  )

  const toggleSidebar = useCallback(() => {
    mutate((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        sidebarCollapsed: !prev.settings.sidebarCollapsed,
      },
    }))
  }, [mutate])

  const exportWorkspaceJson = useCallback(async () => {
    await osRepository.saveSnapshot(snapshot)
    return osRepository.exportJson()
  }, [snapshot])

  const importWorkspaceJson = useCallback(async (raw: string, mode: 'replace' | 'merge') => {
    const updated = await osRepository.importJson(raw, mode)
    setSnapshot(updated)
  }, [])

  const resetWorkspace = useCallback(async () => {
    const empty = await osRepository.reset()
    setSnapshot(empty)
  }, [])

  const loadSandboxData = useCallback(async () => {
    const demo = createSandboxSnapshot()
    await osRepository.saveSnapshot(demo)
    setSnapshot(demo)
  }, [])

  // Resources
  const addResource = useCallback(
    (input: Omit<ResourceItem, 'id' | 'createdAt' | 'updatedAt'>): ResourceItem => {
      const now = new Date().toISOString()
      const item: ResourceItem = {
        ...input,
        url: normalizeUrl(input.url),
        id: createId('res'),
        createdAt: now,
        updatedAt: now,
      }
      mutate((prev) => ({ ...prev, resources: [item, ...prev.resources] }))
      return item
    },
    [mutate],
  )

  const updateResource = useCallback(
    (id: string, patch: Partial<Omit<ResourceItem, 'id' | 'createdAt'>>) => {
      mutate((prev) => ({
        ...prev,
        resources: prev.resources.map((r) =>
          r.id === id
            ? {
                ...r,
                ...patch,
                url: patch.url !== undefined ? normalizeUrl(patch.url) : r.url,
                updatedAt: new Date().toISOString(),
              }
            : r,
        ),
      }))
    },
    [mutate],
  )

  const deleteResource = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        resources: prev.resources.filter((r) => r.id !== id),
        tasks: prev.tasks.map((t) => ({
          ...t,
          resourceIds: t.resourceIds.filter((rid) => rid !== id),
        })),
        courses: prev.courses.map((c) => ({
          ...c,
          resourceIds: c.resourceIds.filter((rid) => rid !== id),
        })),
        exams: prev.exams.map((e) => ({
          ...e,
          resourceIds: e.resourceIds.filter((rid) => rid !== id),
        })),
        assignments: prev.assignments.map((a) => ({
          ...a,
          resourceIds: a.resourceIds.filter((rid) => rid !== id),
        })),
        ieltsLogs: prev.ieltsLogs.map((l) =>
          l.resourceId === id ? { ...l, resourceId: undefined } : l,
        ),
        ieltsTemplates: prev.ieltsTemplates.map((t) =>
          t.resourceId === id ? { ...t, resourceId: undefined } : t,
        ),
      }))
    },
    [mutate],
  )

  const togglePinResource = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        resources: prev.resources.map((r) =>
          r.id === id ? { ...r, pinned: !r.pinned, updatedAt: new Date().toISOString() } : r,
        ),
      }))
    },
    [mutate],
  )

  // Tasks
  const addTask = useCallback(
    (input: Omit<TaskItem, 'id' | 'createdAt' | 'completedAt'>): TaskItem => {
      const task: TaskItem = {
        ...input,
        id: createId('tsk'),
        createdAt: new Date().toISOString(),
        completedAt: input.status === 'done' ? new Date().toISOString() : undefined,
      }
      mutate((prev) => ({ ...prev, tasks: [task, ...prev.tasks] }))
      return task
    },
    [mutate],
  )

  const updateTask = useCallback(
    (id: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>) => {
      mutate((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }))
    },
    [mutate],
  )

  const setTaskStatus = useCallback(
    (id: string, status: TaskStatus) => {
      mutate((prev) => {
        const target = prev.tasks.find((t) => t.id === id)
        if (!target) return prev

        const updatedTasks = prev.tasks.map((t) =>
          t.id === id
            ? {
                ...t,
                status,
                completedAt: status === 'done' ? new Date().toISOString() : undefined,
              }
            : t,
        )

        // If completing a recurring task from non-done, automatically spawn the next occurrence
        if (status === 'done' && target.status !== 'done' && target.recurrence !== 'none') {
          const nextTask: TaskItem = {
            ...target,
            id: createId('tsk'),
            status: 'todo',
            deadline: nextRecurrenceDeadline(target.deadline, target.recurrence),
            subtasks: target.subtasks.map((s) => ({ ...s, id: createId('sub'), done: false })),
            createdAt: new Date().toISOString(),
            completedAt: undefined,
          }
          return { ...prev, tasks: [nextTask, ...updatedTasks] }
        }

        return { ...prev, tasks: updatedTasks }
      })
    },
    [mutate],
  )

  const deleteTask = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        tasks: prev.tasks.filter((t) => t.id !== id),
      }))
    },
    [mutate],
  )

  // IELTS
  const updateIeltsGoal = useCallback(
    (skill: IELTSSkill, patch: Partial<IELTSSkillGoal>) => {
      mutate((prev) => ({
        ...prev,
        ieltsGoals: prev.ieltsGoals.map((g) => (g.skill === skill ? { ...g, ...patch } : g)),
      }))
    },
    [mutate],
  )

  const addIeltsLog = useCallback(
    (input: Omit<IELTSPracticeLog, 'id'>) => {
      const log: IELTSPracticeLog = { ...input, id: createId('ilg') }
      mutate((prev) => {
        const updatedGoals =
          typeof input.bandScore === 'number'
            ? prev.ieltsGoals.map((g) =>
                g.skill === input.skill ? { ...g, currentBand: input.bandScore ?? g.currentBand } : g,
              )
            : prev.ieltsGoals
        return {
          ...prev,
          ieltsLogs: [log, ...prev.ieltsLogs],
          ieltsGoals: updatedGoals,
        }
      })
    },
    [mutate],
  )

  const deleteIeltsLog = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        ieltsLogs: prev.ieltsLogs.filter((l) => l.id !== id),
      }))
    },
    [mutate],
  )

  const addIeltsTemplate = useCallback(
    (input: Omit<IELTSTemplate, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        ieltsTemplates: [{ ...input, id: createId('itp') }, ...prev.ieltsTemplates],
      }))
    },
    [mutate],
  )

  const updateIeltsTemplate = useCallback(
    (id: string, patch: Partial<Omit<IELTSTemplate, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        ieltsTemplates: prev.ieltsTemplates.map((t) => (t.id === id ? { ...t, ...patch } : t)),
      }))
    },
    [mutate],
  )

  const deleteIeltsTemplate = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        ieltsTemplates: prev.ieltsTemplates.filter((t) => t.id !== id),
      }))
    },
    [mutate],
  )

  // University
  const addCourse = useCallback(
    (input: Omit<CourseItem, 'id'>) => {
      mutate((prev) => ({ ...prev, courses: [...prev.courses, { ...input, id: createId('crs') }] }))
    },
    [mutate],
  )

  const updateCourse = useCallback(
    (id: string, patch: Partial<Omit<CourseItem, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        courses: prev.courses.map((c) => (c.id === id ? { ...c, ...patch } : c)),
      }))
    },
    [mutate],
  )

  const deleteCourse = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        courses: prev.courses.filter((c) => c.id !== id),
        exams: prev.exams.filter((e) => e.courseId !== id),
        assignments: prev.assignments.filter((a) => a.courseId !== id),
      }))
    },
    [mutate],
  )

  const addExam = useCallback(
    (input: Omit<ExamItem, 'id'>) => {
      mutate((prev) => ({ ...prev, exams: [...prev.exams, { ...input, id: createId('exm') }] }))
    },
    [mutate],
  )

  const updateExam = useCallback(
    (id: string, patch: Partial<Omit<ExamItem, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        exams: prev.exams.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      }))
    },
    [mutate],
  )

  const deleteExam = useCallback(
    (id: string) => {
      mutate((prev) => ({ ...prev, exams: prev.exams.filter((e) => e.id !== id) }))
    },
    [mutate],
  )

  const addAssignment = useCallback(
    (input: Omit<AssignmentItem, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        assignments: [...prev.assignments, { ...input, id: createId('asn') }],
      }))
    },
    [mutate],
  )

  const updateAssignment = useCallback(
    (id: string, patch: Partial<Omit<AssignmentItem, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        assignments: prev.assignments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }))
    },
    [mutate],
  )

  const deleteAssignment = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        assignments: prev.assignments.filter((a) => a.id !== id),
      }))
    },
    [mutate],
  )

  // Modular hubs
  const addAiTrackItem = useCallback(
    (input: Omit<AITrackItem, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        aiRoadmap: [...prev.aiRoadmap, { ...input, id: createId('air') }],
      }))
    },
    [mutate],
  )

  const toggleAiTrackItem = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        aiRoadmap: prev.aiRoadmap.map((i) => (i.id === id ? { ...i, completed: !i.completed } : i)),
      }))
    },
    [mutate],
  )

  const deleteAiTrackItem = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        aiRoadmap: prev.aiRoadmap.filter((i) => i.id !== id),
      }))
    },
    [mutate],
  )

  const addAiProject = useCallback(
    (input: Omit<AIProjectItem, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        aiProjects: [...prev.aiProjects, { ...input, id: createId('aip') }],
      }))
    },
    [mutate],
  )

  const updateAiProject = useCallback(
    (id: string, patch: Partial<Omit<AIProjectItem, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        aiProjects: prev.aiProjects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }))
    },
    [mutate],
  )

  const deleteAiProject = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        aiProjects: prev.aiProjects.filter((p) => p.id !== id),
      }))
    },
    [mutate],
  )

  const addResearchProject = useCallback(
    (input: Omit<ResearchProject, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        researchProjects: [{ ...input, id: createId('resj') }, ...prev.researchProjects],
      }))
    },
    [mutate],
  )

  const updateResearchProject = useCallback(
    (id: string, patch: Partial<Omit<ResearchProject, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        researchProjects: prev.researchProjects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      }))
    },
    [mutate],
  )

  const deleteResearchProject = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        researchProjects: prev.researchProjects.filter((p) => p.id !== id),
      }))
    },
    [mutate],
  )

  const updateCareerProfile = useCallback(
    (patch: Partial<CareerProfile>) => {
      mutate((prev) => ({
        ...prev,
        careerProfile: { ...prev.careerProfile, ...patch },
      }))
    },
    [mutate],
  )

  const addJobApplication = useCallback(
    (input: Omit<JobApplication, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        applications: [{ ...input, id: createId('job') }, ...prev.applications],
      }))
    },
    [mutate],
  )

  const updateJobApplication = useCallback(
    (id: string, patch: Partial<Omit<JobApplication, 'id'>>) => {
      mutate((prev) => ({
        ...prev,
        applications: prev.applications.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      }))
    },
    [mutate],
  )

  const deleteJobApplication = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        applications: prev.applications.filter((a) => a.id !== id),
      }))
    },
    [mutate],
  )

  const addHabit = useCallback(
    (name: string, targetPerWeek: number) => {
      mutate((prev) => ({
        ...prev,
        habits: [...prev.habits, { id: createId('hab'), name, targetPerWeek, completedDates: [] }],
      }))
    },
    [mutate],
  )

  const toggleHabitDate = useCallback(
    (id: string, dateKey: string = toLocalDateKey()) => {
      mutate((prev) => ({
        ...prev,
        habits: prev.habits.map((h) => {
          if (h.id !== id) return h
          const exists = h.completedDates.includes(dateKey)
          return {
            ...h,
            completedDates: exists
              ? h.completedDates.filter((d) => d !== dateKey)
              : [...h.completedDates, dateKey],
          }
        }),
      }))
    },
    [mutate],
  )

  const deleteHabit = useCallback(
    (id: string) => {
      mutate((prev) => ({ ...prev, habits: prev.habits.filter((h) => h.id !== id) }))
    },
    [mutate],
  )

  const addHealthLog = useCallback(
    (input: Omit<HealthLog, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        healthLogs: [{ ...input, id: createId('hlt') }, ...prev.healthLogs],
      }))
    },
    [mutate],
  )

  const deleteHealthLog = useCallback(
    (id: string) => {
      mutate((prev) => ({ ...prev, healthLogs: prev.healthLogs.filter((h) => h.id !== id) }))
    },
    [mutate],
  )

  const addFinanceEntry = useCallback(
    (input: Omit<FinanceEntry, 'id'>) => {
      mutate((prev) => ({
        ...prev,
        financeEntries: [{ ...input, id: createId('fin') }, ...prev.financeEntries],
      }))
    },
    [mutate],
  )

  const deleteFinanceEntry = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        financeEntries: prev.financeEntries.filter((f) => f.id !== id),
      }))
    },
    [mutate],
  )

  const openResourceLinker = useCallback(
    (config: {
      title: string
      linkedIds: string[]
      defaultCategory?: string
      onSave: (ids: string[]) => void
    }) => {
      setResourceLinkerTarget(config)
    },
    [],
  )

  const closeResourceLinker = useCallback(() => {
    setResourceLinkerTarget(null)
  }, [])

  const openVaultCategory = useCallback((category: string) => {
    setVaultCategoryFilter(category)
    setActiveModule('vault')
  }, [])

  const updateAlarm = useCallback(
    (patch: Partial<AlarmConfig>) => {
      mutate((prev) => ({
        ...prev,
        alarm: {
          ...prev.alarm,
          ...patch,
        },
      }))
    },
    [mutate],
  )

  const addAlarmTrack = useCallback(
    (title: string, url: string) => {
      const cleanUrl = normalizeUrl(url)
      if (!cleanUrl) return
      const nextTrack: AlarmTrack = {
        id: createId('trk'),
        title: title.trim() || 'Bài hát báo thức',
        url: cleanUrl,
      }
      mutate((prev) => ({
        ...prev,
        alarm: {
          ...prev.alarm,
          customTracks: [...prev.alarm.customTracks, nextTrack],
        },
      }))
    },
    [mutate],
  )

  const deleteAlarmTrack = useCallback(
    (id: string) => {
      mutate((prev) => ({
        ...prev,
        alarm: {
          ...prev.alarm,
          customTracks: prev.alarm.customTracks.filter((t) => t.id !== id),
        },
      }))
    },
    [mutate],
  )

  const clearSyncParamFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return
    const url = new URL(window.location.href)
    if (url.searchParams.has('syncAlarm')) {
      url.searchParams.delete('syncAlarm')
      window.history.replaceState({}, '', url.pathname + url.search + url.hash)
    }
  }, [])

  const applyPendingAlarmSync = useCallback(() => {
    if (!pendingAlarmSync) return
    mutate((prev) => ({
      ...prev,
      alarm: {
        ...prev.alarm,
        ...pendingAlarmSync,
        customTracks: Array.isArray(pendingAlarmSync.customTracks)
          ? pendingAlarmSync.customTracks
          : prev.alarm.customTracks,
        daysOfWeek: Array.isArray(pendingAlarmSync.daysOfWeek)
          ? pendingAlarmSync.daysOfWeek
          : prev.alarm.daysOfWeek,
      },
    }))
    setPendingAlarmSync(null)
    clearSyncParamFromUrl()
  }, [pendingAlarmSync, mutate, clearSyncParamFromUrl])

  const dismissPendingAlarmSync = useCallback(() => {
    setPendingAlarmSync(null)
    clearSyncParamFromUrl()
  }, [clearSyncParamFromUrl])

  const fireAlarmTrigger = useCallback(
    (markTriggeredToday: boolean) => {
      setAlarmSnoozedUntil(null)
      setAlarmRinging(true)
      if (markTriggeredToday) {
        const todayKey = toLocalDateKey()
        mutate((prev) => ({
          ...prev,
          alarm: {
            ...prev.alarm,
            lastTriggeredDate: todayKey,
          },
        }))
      }
      const title = snapshot.alarm.label || 'Báo thức Daniel OS'
      const body = 'Đã tới giờ thức dậy! Bấm để phát bài nhạc hôm nay.'
      void sendDesktopNotification({
        title,
        body,
        tag: 'daniel-os-alarm',
        requireInteraction: true,
        onClick: () => setActiveModule('alarm'),
      })
    },
    [mutate, snapshot.alarm.label],
  )

  const triggerAlarmNow = useCallback(() => {
    fireAlarmTrigger(false)
  }, [fireAlarmTrigger])

  const dismissAlarm = useCallback(() => {
    setAlarmRinging(false)
    setAlarmSnoozedUntil(null)
  }, [])

  const snoozeAlarm = useCallback(() => {
    const mins = Math.max(1, snapshot.alarm.snoozeMinutes || 5)
    setAlarmRinging(false)
    setAlarmSnoozedUntil(Date.now() + mins * 60_000)
  }, [snapshot.alarm.snoozeMinutes])

  // Global 1-second alarm watcher while app/PWA is open
  useEffect(() => {
    if (!isLoaded) return
    const timer = window.setInterval(() => {
      const now = new Date()
      if (alarmSnoozedUntil && now.getTime() >= alarmSnoozedUntil) {
        fireAlarmTrigger(false)
        return
      }
      if (!snapshot.alarm.enabled || alarmRinging) return
      const hh = String(now.getHours()).padStart(2, '0')
      const mm = String(now.getMinutes()).padStart(2, '0')
      const currentHHmm = `${hh}:${mm}`
      const todayKey = toLocalDateKey(now)
      const dayMatches = snapshot.alarm.daysOfWeek.includes(now.getDay())
      if (
        dayMatches &&
        currentHHmm === snapshot.alarm.time &&
        snapshot.alarm.lastTriggeredDate !== todayKey
      ) {
        fireAlarmTrigger(true)
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [
    isLoaded,
    alarmSnoozedUntil,
    alarmRinging,
    snapshot.alarm.enabled,
    snapshot.alarm.time,
    snapshot.alarm.daysOfWeek,
    snapshot.alarm.lastTriggeredDate,
    fireAlarmTrigger,
  ])

  const getPhaseDurationMs = useCallback(
    (phase: PomodoroPhase, cfg: PomodoroConfig = snapshot.pomodoro): number => {
      if (phase === 'short_break') return Math.max(1, cfg.shortBreakMinutes) * 60_000
      if (phase === 'long_break') return Math.max(1, cfg.longBreakMinutes) * 60_000
      return Math.max(1, cfg.focusMinutes) * 60_000
    },
    [snapshot.pomodoro],
  )

  const notifyPomodoro = useCallback(
    (title: string, body: string, requireInteraction: boolean = true) => {
      if (!snapshot.pomodoro.desktopNotifyEnabled) return
      void sendDesktopNotification({
        title,
        body,
        tag: 'daniel-os-pomodoro',
        requireInteraction,
        onClick: () => setActiveModule('health'),
      })
    },
    [snapshot.pomodoro.desktopNotifyEnabled],
  )

  const testPomodoroNotification = useCallback(async (): Promise<boolean> => {
    alarmAudioEngine.unlock()
    if (typeof window === 'undefined' || !('Notification' in window)) return false
    let perm = Notification.permission
    if (perm === 'default') {
      perm = await Notification.requestPermission()
    }
    if (perm !== 'granted') return false
    alarmAudioEngine.playPostureCue(snapshot.pomodoro.volume)
    return sendDesktopNotification({
      title: 'Daniel OS · Thông báo Desktop đã sẵn sàng',
      body: 'Khi hết phiên 45p hoặc ngồi quá lâu, thông báo sẽ ghim ở góc màn hình như thế này!',
      tag: 'daniel-os-pomodoro-test',
      requireInteraction: false,
      onClick: () => setActiveModule('health'),
    })
  }, [snapshot.pomodoro.volume])

  const recordPomodoroDayStat = useCallback(
    (patch: { addFocusMin?: number; addSession?: number; addStretch?: number; backComfort?: number }) => {
      const todayKey = toLocalDateKey()
      mutate((prev) => {
        const list = prev.pomodoroStats ?? []
        const existing = list.find((s) => s.date === todayKey) ?? {
          id: todayKey,
          date: todayKey,
          focusMinutes: 0,
          completedSessions: 0,
          stretchBreaksDone: 0,
        }
        const updated = {
          ...existing,
          focusMinutes: existing.focusMinutes + (patch.addFocusMin ?? 0),
          completedSessions: existing.completedSessions + (patch.addSession ?? 0),
          stretchBreaksDone: existing.stretchBreaksDone + (patch.addStretch ?? 0),
          backComfort: patch.backComfort ?? existing.backComfort,
        }
        const others = list.filter((s) => s.date !== todayKey)
        return {
          ...prev,
          pomodoroStats: [updated, ...others].slice(0, 60),
        }
      })
    },
    [mutate],
  )

  const updatePomodoro = useCallback(
    (patch: Partial<PomodoroConfig>) => {
      const nextCfg: PomodoroConfig = { ...snapshot.pomodoro, ...patch }
      mutate((prev) => ({
        ...prev,
        pomodoro: nextCfg,
      }))
      setPomodoroState((prev) => {
        if (prev.running) return prev
        const touchesDuration =
          (prev.phase === 'focus' && patch.focusMinutes !== undefined) ||
          (prev.phase === 'short_break' && patch.shortBreakMinutes !== undefined) ||
          (prev.phase === 'long_break' && patch.longBreakMinutes !== undefined)
        if (!touchesDuration) return prev
        return {
          ...prev,
          remainingMs: getPhaseDurationMs(prev.phase, nextCfg),
          targetEndMs: null,
        }
      })
    },
    [mutate, snapshot.pomodoro, getPhaseDurationMs],
  )

  const startPomodoro = useCallback(() => {
    alarmAudioEngine.unlock()
    if (
      snapshot.pomodoro.desktopNotifyEnabled &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'default'
    ) {
      Notification.requestPermission().catch(() => undefined)
    }
    setPomodoroState((prev) => {
      if (prev.running) return prev
      const baseMs = prev.remainingMs > 0 ? prev.remainingMs : getPhaseDurationMs(prev.phase)
      return {
        ...prev,
        running: true,
        remainingMs: baseMs,
        targetEndMs: Date.now() + baseMs,
      }
    })
  }, [getPhaseDurationMs, snapshot.pomodoro.desktopNotifyEnabled])

  const pausePomodoro = useCallback(() => {
    setPomodoroState((prev) => {
      if (!prev.running) return prev
      const left = prev.targetEndMs ? Math.max(0, prev.targetEndMs - Date.now()) : prev.remainingMs
      return {
        ...prev,
        running: false,
        remainingMs: left,
        targetEndMs: null,
      }
    })
  }, [])

  const resetPomodoro = useCallback(() => {
    setPomodoroState((prev) => ({
      ...prev,
      running: false,
      remainingMs: getPhaseDurationMs(prev.phase),
      targetEndMs: null,
      midCueFired: false,
      midAlertActive: false,
    }))
  }, [getPhaseDurationMs])

  const switchPomodoroPhase = useCallback(
    (phase: PomodoroPhase) => {
      setPomodoroState((prev) => ({
        ...prev,
        phase,
        running: false,
        remainingMs: getPhaseDurationMs(phase),
        targetEndMs: null,
        midCueFired: false,
        midAlertActive: false,
        breakOverlayOpen: phase === 'focus' ? false : prev.breakOverlayOpen,
      }))
    },
    [getPhaseDurationMs],
  )

  const completeStretchBreak = useCallback(() => {
    alarmAudioEngine.unlock()
    recordPomodoroDayStat({ addStretch: 1 })
    setPomodoroState((prev) => ({
      ...prev,
      phase: 'focus',
      running: false,
      remainingMs: getPhaseDurationMs('focus'),
      targetEndMs: null,
      sitMs: 0,
      midCueFired: false,
      midAlertActive: false,
      breakOverlayOpen: false,
      snoozeUsed: false,
      sitAlertFired: false,
    }))
  }, [getPhaseDurationMs, recordPomodoroDayStat])

  const extendSitByTwoMinutes = useCallback(() => {
    alarmAudioEngine.unlock()
    const twoMin = 2 * 60_000
    setPomodoroState((prev) => ({
      ...prev,
      phase: 'focus',
      running: true,
      remainingMs: twoMin,
      targetEndMs: Date.now() + twoMin,
      breakOverlayOpen: false,
      snoozeUsed: true,
    }))
  }, [])

  const skipPomodoroBreak = useCallback(() => {
    setPomodoroState((prev) => ({
      ...prev,
      phase: 'focus',
      running: false,
      remainingMs: getPhaseDurationMs('focus'),
      targetEndMs: null,
      breakOverlayOpen: false,
      midCueFired: false,
      midAlertActive: false,
    }))
  }, [getPhaseDurationMs])

  const setPomodoroBackComfort = useCallback(
    (score: number) => {
      recordPomodoroDayStat({ backComfort: score })
    },
    [recordPomodoroDayStat],
  )

  const dismissPomodoroMidAlert = useCallback(() => {
    setPomodoroState((prev) => ({ ...prev, midAlertActive: false }))
  }, [])

  const setPomodoroFullscreen = useCallback((open: boolean) => {
    setPomodoroState((prev) => ({ ...prev, fullscreen: open }))
  }, [])

  const openPomodoroBreakOverlay = useCallback(() => {
    alarmAudioEngine.unlock()
    const breakMs = getPhaseDurationMs('short_break')
    setPomodoroState((prev) => ({
      ...prev,
      phase: prev.phase === 'focus' ? 'short_break' : prev.phase,
      running: true,
      remainingMs: prev.phase === 'focus' ? breakMs : prev.remainingMs || breakMs,
      targetEndMs:
        Date.now() + (prev.phase === 'focus' ? breakMs : prev.remainingMs || breakMs),
      breakOverlayOpen: true,
      fullscreen: false,
    }))
  }, [getPhaseDurationMs])

  // Timestamp-based Pomodoro ticker + posture protection alerts
  useEffect(() => {
    if (!pomodoroState.running || !pomodoroState.targetEndMs) return
    let lastTickMs = Date.now()

    const id = window.setInterval(() => {
      const nowMs = Date.now()
      const deltaMs = Math.max(0, nowMs - lastTickMs)
      lastTickMs = nowMs

      setPomodoroState((prev) => {
        if (!prev.running || !prev.targetEndMs) return prev
        const remaining = Math.max(0, prev.targetEndMs - nowMs)
        const cfg = snapshot.pomodoro
        const nextSitMs = prev.phase === 'focus' ? prev.sitMs + deltaMs : prev.sitMs

        // Mid-focus posture reminder at 25 mins for long sessions (>= 35m)
        const totalFocusMs = Math.max(1, cfg.focusMinutes) * 60_000
        const elapsedMs = totalFocusMs - remaining
        let nextMidCue = prev.midCueFired
        let nextMidAlert = prev.midAlertActive
        if (
          prev.phase === 'focus' &&
          cfg.midPostureReminder &&
          cfg.focusMinutes >= 35 &&
          !prev.midCueFired &&
          elapsedMs >= 25 * 60_000 &&
          remaining > 60_000
        ) {
          nextMidCue = true
          nextMidAlert = true
          if (cfg.soundEnabled) {
            alarmAudioEngine.playPostureCue(cfg.volume)
          }
          notifyPomodoro(
            'Nhắc tư thế (đã ngồi 25 phút)',
            'Thả lỏng vai, chỉnh thẳng lưng và uống ngụm nước nhé!',
          )
        }

        // Max continuous sitting safeguard
        let nextSitAlertFired = prev.sitAlertFired
        if (
          prev.phase === 'focus' &&
          !prev.sitAlertFired &&
          nextSitMs >= Math.max(15, cfg.maxContinuousSitMinutes) * 60_000 &&
          remaining > 15_000
        ) {
          nextSitAlertFired = true
          if (cfg.soundEnabled) {
            alarmAudioEngine.playPreview(cfg.volume)
          }
          notifyPomodoro(
            `Đã ngồi liên tục ${Math.round(nextSitMs / 60_000)} phút!`,
            'Đứng dậy vận động nhẹ để tránh đau thắt lưng.',
          )
        }

        if (remaining > 0) {
          return {
            ...prev,
            remainingMs: remaining,
            sitMs: nextSitMs,
            midCueFired: nextMidCue,
            midAlertActive: nextMidAlert,
            sitAlertFired: nextSitAlertFired,
          }
        }

        // Phase finished!
        if (prev.phase === 'focus') {
          const nextCycles = prev.cyclesCompleted + 1
          const isLong = nextCycles % Math.max(2, cfg.cyclesBeforeLongBreak) === 0
          const nextBreakPhase: PomodoroPhase = isLong ? 'long_break' : 'short_break'
          const breakMs = getPhaseDurationMs(nextBreakPhase, cfg)

          recordPomodoroDayStat({
            addFocusMin: Math.max(1, cfg.focusMinutes),
            addSession: 1,
          })

          if (cfg.soundEnabled) {
            alarmAudioEngine.playPreview(cfg.volume)
          }
          notifyPomodoro(
            isLong ? 'Nghỉ dài 15 phút — Đứng dậy ngay!' : 'Hết phiên tập trung — Đứng dậy giãn lưng!',
            'Nhạc focus đã tự tạm dừng. Hãy đứng lên vươn vai bảo vệ cột sống.',
          )

          return {
            ...prev,
            phase: nextBreakPhase,
            running: true,
            remainingMs: breakMs,
            targetEndMs: nowMs + breakMs,
            cyclesCompleted: nextCycles,
            sitMs: nextSitMs,
            midCueFired: false,
            midAlertActive: false,
            breakOverlayOpen: true,
            fullscreen: false,
          }
        }

        // Break finished -> wait for user to confirm ready to resume focus
        if (cfg.soundEnabled) {
          alarmAudioEngine.playBreakDoneCue(cfg.volume)
        }
        notifyPomodoro(
          'Hết giờ nghỉ giãn cơ',
          'Sẵn sàng quay lại phiên tập trung mới!',
        )
        return {
          ...prev,
          running: false,
          remainingMs: 0,
          targetEndMs: null,
        }
      })
    }, 500)

    return () => window.clearInterval(id)
  }, [
    pomodoroState.running,
    pomodoroState.targetEndMs,
    snapshot.pomodoro,
    getPhaseDurationMs,
    notifyPomodoro,
    recordPomodoroDayStat,
  ])

  // Sync browser tab title while Pomodoro is active
  useEffect(() => {
    if (typeof document === 'undefined') return
    const defaultTitle = 'DANIEL OS — Your life. One system.'
    if (!pomodoroState.running && !pomodoroState.breakOverlayOpen) {
      document.title = defaultTitle
      return
    }
    const label =
      pomodoroState.phase === 'focus' ? 'Focus' : 'Đứng dậy!'
    document.title = `[${formatTimerMMSS(pomodoroState.remainingMs)} · ${label}] DANIEL OS`
    return () => {
      document.title = defaultTitle
    }
  }, [
    pomodoroState.running,
    pomodoroState.remainingMs,
    pomodoroState.phase,
    pomodoroState.breakOverlayOpen,
  ])

  const value = useMemo<OSContextValue>(
    () => ({
      snapshot,
      briefing,
      isLoaded,
      activeModule,
      setActiveModule,
      vaultCategoryFilter,
      setVaultCategoryFilter,
      openVaultCategory,
      commandPaletteOpen,
      setCommandPaletteOpen,
      assistantDrawerOpen,
      setAssistantDrawerOpen,
      resourceLinkerTarget,
      openResourceLinker,
      closeResourceLinker,
      updateSettings,
      toggleTheme,
      setTheme,
      toggleSidebar,
      exportWorkspaceJson,
      importWorkspaceJson,
      resetWorkspace,
      loadSandboxData,
      addResource,
      updateResource,
      deleteResource,
      togglePinResource,
      addTask,
      updateTask,
      setTaskStatus,
      deleteTask,
      updateIeltsGoal,
      addIeltsLog,
      deleteIeltsLog,
      addIeltsTemplate,
      updateIeltsTemplate,
      deleteIeltsTemplate,
      addCourse,
      updateCourse,
      deleteCourse,
      addExam,
      updateExam,
      deleteExam,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      addAiTrackItem,
      toggleAiTrackItem,
      deleteAiTrackItem,
      addAiProject,
      updateAiProject,
      deleteAiProject,
      addResearchProject,
      updateResearchProject,
      deleteResearchProject,
      updateCareerProfile,
      addJobApplication,
      updateJobApplication,
      deleteJobApplication,
      addHabit,
      toggleHabitDate,
      deleteHabit,
      addHealthLog,
      deleteHealthLog,
      addFinanceEntry,
      deleteFinanceEntry,
      alarmRinging,
      alarmSnoozedUntil,
      bedsideMode,
      setBedsideMode,
      pendingAlarmSync,
      applyPendingAlarmSync,
      dismissPendingAlarmSync,
      updateAlarm,
      addAlarmTrack,
      deleteAlarmTrack,
      triggerAlarmNow,
      dismissAlarm,
      snoozeAlarm,
      pomodoroPhase: pomodoroState.phase,
      pomodoroRunning: pomodoroState.running,
      pomodoroRemainingMs: pomodoroState.remainingMs,
      pomodoroTargetEndMs: pomodoroState.targetEndMs,
      pomodoroCyclesCompleted: pomodoroState.cyclesCompleted,
      pomodoroSitMinutes: Math.floor(pomodoroState.sitMs / 60_000),
      pomodoroBreakOverlayOpen: pomodoroState.breakOverlayOpen,
      pomodoroFullscreen: pomodoroState.fullscreen,
      pomodoroSnoozeUsed: pomodoroState.snoozeUsed,
      pomodoroMidAlertActive: pomodoroState.midAlertActive,
      dismissPomodoroMidAlert,
      setPomodoroFullscreen,
      updatePomodoro,
      startPomodoro,
      pausePomodoro,
      resetPomodoro,
      switchPomodoroPhase,
      completeStretchBreak,
      extendSitByTwoMinutes,
      skipPomodoroBreak,
      setPomodoroBackComfort,
      openPomodoroBreakOverlay,
      testPomodoroNotification,
    }),
    [
      snapshot,
      briefing,
      isLoaded,
      activeModule,
      vaultCategoryFilter,
      openVaultCategory,
      commandPaletteOpen,
      assistantDrawerOpen,
      resourceLinkerTarget,
      openResourceLinker,
      closeResourceLinker,
      updateSettings,
      toggleTheme,
      setTheme,
      toggleSidebar,
      exportWorkspaceJson,
      importWorkspaceJson,
      resetWorkspace,
      loadSandboxData,
      addResource,
      updateResource,
      deleteResource,
      togglePinResource,
      addTask,
      updateTask,
      setTaskStatus,
      deleteTask,
      updateIeltsGoal,
      addIeltsLog,
      deleteIeltsLog,
      addIeltsTemplate,
      updateIeltsTemplate,
      deleteIeltsTemplate,
      addCourse,
      updateCourse,
      deleteCourse,
      addExam,
      updateExam,
      deleteExam,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      addAiTrackItem,
      toggleAiTrackItem,
      deleteAiTrackItem,
      addAiProject,
      updateAiProject,
      deleteAiProject,
      addResearchProject,
      updateResearchProject,
      deleteResearchProject,
      updateCareerProfile,
      addJobApplication,
      updateJobApplication,
      deleteJobApplication,
      addHabit,
      toggleHabitDate,
      deleteHabit,
      addHealthLog,
      deleteHealthLog,
      addFinanceEntry,
      deleteFinanceEntry,
      alarmRinging,
      alarmSnoozedUntil,
      bedsideMode,
      pendingAlarmSync,
      applyPendingAlarmSync,
      dismissPendingAlarmSync,
      updateAlarm,
      addAlarmTrack,
      deleteAlarmTrack,
      triggerAlarmNow,
      dismissAlarm,
      snoozeAlarm,
      pomodoroState,
      dismissPomodoroMidAlert,
      setPomodoroFullscreen,
      updatePomodoro,
      startPomodoro,
      pausePomodoro,
      resetPomodoro,
      switchPomodoroPhase,
      completeStretchBreak,
      extendSitByTwoMinutes,
      skipPomodoroBreak,
      setPomodoroBackComfort,
      openPomodoroBreakOverlay,
      testPomodoroNotification,
    ],
  )

  return <OSContext.Provider value={value}>{children}</OSContext.Provider>
}

export function useOS(): OSContextValue {
  const ctx = useContext(OSContext)
  if (!ctx) throw new Error('useOS must be used within OSProvider')
  return ctx
}
