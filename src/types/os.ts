export type ThemeMode = 'dark' | 'light'

export type ModuleId =
  | 'command'
  | 'tasks'
  | 'ielts'
  | 'university'
  | 'ai-engineer'
  | 'research'
  | 'career'
  | 'health'
  | 'alarm'
  | 'finance'
  | 'vault'
  | 'analytics'
  | 'settings'

export type TaskCategory =
  | 'IELTS'
  | 'University'
  | 'AI Engineer'
  | 'Research'
  | 'Career'
  | 'Health'
  | 'Personal'

export type TaskPriority = 'P0' | 'P1' | 'P2' | 'P3'
export type TaskStatus = 'todo' | 'in_progress' | 'done'
export type RecurrenceRule = 'none' | 'daily' | 'weekly' | 'monthly'

export interface Subtask {
  id: string
  title: string
  done: boolean
}

export interface TaskItem {
  id: string
  title: string
  description: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  deadline?: string // ISO string or YYYY-MM-DDTHH:mm
  recurrence: RecurrenceRule
  estimatedMinutes?: number
  subtasks: Subtask[]
  resourceIds: string[]
  courseId?: string
  createdAt: string
  completedAt?: string
}

export type ResourceIconKey =
  | 'file-text'
  | 'book'
  | 'code'
  | 'github'
  | 'globe'
  | 'video'
  | 'database'
  | 'graduation-cap'
  | 'sparkles'
  | 'folder'
  | 'link'
  | 'terminal'

export type ResourceType =
  | 'Google Docs'
  | 'Notion'
  | 'GitHub'
  | 'PDF'
  | 'Website'
  | 'Video'
  | 'Other'

export interface ResourceItem {
  id: string
  title: string
  url: string
  icon: ResourceIconKey
  type: ResourceType
  category: string
  tags: string[]
  notes: string
  pinned: boolean
  createdAt: string
  updatedAt: string
}

export type IELTSSkill =
  | 'writing_task_1'
  | 'writing_task_2'
  | 'reading'
  | 'listening'
  | 'speaking'

export interface IELTSSkillGoal {
  skill: IELTSSkill
  targetBand: number
  currentBand: number | null
}

export interface IELTSPracticeLog {
  id: string
  date: string // YYYY-MM-DD
  skill: IELTSSkill
  topic: string
  durationMinutes: number
  bandScore?: number
  notes: string
  resourceId?: string
}

export interface IELTSTemplate {
  id: string
  skill: IELTSSkill
  title: string
  content: string
  tags: string[]
  resourceId?: string
}

export interface CourseNoteImage {
  id: string
  dataUrl: string
  addedAt: string
}

export interface CourseNoteItem {
  id: string
  title: string
  content: string
  pinned: boolean
  updatedAt: string
  images?: CourseNoteImage[]
}

export interface CourseItem {
  id: string
  code: string
  name: string
  credits: number
  semester: string
  instructor: string
  targetGrade: string
  notes: string
  noteEntries?: CourseNoteItem[]
  resourceIds: string[]
}

export interface ExamItem {
  id: string
  courseId: string
  title: string
  dateTime: string // YYYY-MM-DDTHH:mm
  room: string
  format: string
  notes: string
  resourceIds: string[]
}

export interface AssignmentItem {
  id: string
  courseId: string
  title: string
  deadline: string // YYYY-MM-DDTHH:mm
  weightPercent?: number
  status: TaskStatus
  notes: string
  resourceIds: string[]
}

export type AITrackName =
  | 'Python & Math'
  | 'Machine Learning'
  | 'Deep Learning'
  | 'RAG & LLMs'
  | 'AI Agents'
  | 'MLOps'

export interface AITrackItem {
  id: string
  track: AITrackName
  title: string
  notes: string
  completed: boolean
  resourceId?: string
}

export interface AIProjectItem {
  id: string
  name: string
  stack: string[]
  status: 'Planning' | 'Building' | 'Shipped'
  notes: string
  resourceId?: string
}

export interface ResearchProject {
  id: string
  title: string
  stage: 'Idea' | 'Literature' | 'Experiment' | 'Writing' | 'Submitted'
  deadline?: string
  hypothesis: string
  resultNotes: string
  resourceIds: string[]
}

export interface CareerProfile {
  headline: string
  cvResourceId?: string
  portfolioResourceId?: string
  linkedinResourceId?: string
}

export interface JobApplication {
  id: string
  company: string
  role: string
  stage: 'Wishlist' | 'Applied' | 'OA' | 'Interview' | 'Offer' | 'Rejected'
  deadline?: string
  interviewDate?: string
  notes: string
  resourceId?: string
}

export interface HabitItem {
  id: string
  name: string
  targetPerWeek: number
  completedDates: string[] // YYYY-MM-DD
}

export interface HealthLog {
  id: string
  date: string // YYYY-MM-DD
  sleepHours?: number
  workoutMinutes?: number
  workoutType?: string
  energyLevel?: number // 1-5
  notes?: string
}

export interface FinanceEntry {
  id: string
  date: string // YYYY-MM-DD
  type: 'income' | 'expense'
  category: string
  amount: number
  note: string
}

export interface AlarmTrack {
  id: string
  title: string
  url: string
}

export interface AlarmConfig {
  enabled: boolean
  time: string // HH:mm
  daysOfWeek: number[] // 0 = CN .. 6 = T7
  label: string
  playlistUrl: string
  dailyMode: 'sequential' | 'daily-shuffle'
  fallbackChime: boolean
  snoozeMinutes: number
  volume: number // 0..100
  customTracks: AlarmTrack[]
  lastTriggeredDate?: string // YYYY-MM-DD
}

export type PomodoroPhase = 'focus' | 'short_break' | 'long_break'

export type PomodoroBackgroundPreset =
  | 'emerald'
  | 'midnight'
  | 'amber'
  | 'forest'
  | 'aurora'
  | 'lofi'
  | 'oled'
  | 'custom'

export interface PomodoroConfig {
  focusMinutes: number
  shortBreakMinutes: number
  longBreakMinutes: number
  cyclesBeforeLongBreak: number
  maxContinuousSitMinutes: number
  midPostureReminder: boolean
  strictBreak: boolean
  soundEnabled: boolean
  desktopNotifyEnabled: boolean
  volume: number // 0..100
  youtubeUrl: string
  backgroundPreset: PomodoroBackgroundPreset
  customBackgroundUrl: string
  backgroundDim: number // 20..85
}

export interface PomodoroDailyStat {
  id: string // YYYY-MM-DD
  date: string // YYYY-MM-DD
  focusMinutes: number
  completedSessions: number
  stretchBreaksDone: number
  backComfort?: number // 1..5
}

export interface UserSettings {
  ownerName: string
  tagline: string
  theme: ThemeMode
  sidebarCollapsed: boolean
  activeSemester: string
  currency: string
  aiProvider: 'rule-based' | 'gemini'
}

export interface OSDataSnapshot {
  version: number
  exportedAt: string
  settings: UserSettings
  tasks: TaskItem[]
  resources: ResourceItem[]
  ieltsGoals: IELTSSkillGoal[]
  ieltsLogs: IELTSPracticeLog[]
  ieltsTemplates: IELTSTemplate[]
  courses: CourseItem[]
  exams: ExamItem[]
  assignments: AssignmentItem[]
  aiRoadmap: AITrackItem[]
  aiProjects: AIProjectItem[]
  researchProjects: ResearchProject[]
  careerProfile: CareerProfile
  applications: JobApplication[]
  habits: HabitItem[]
  healthLogs: HealthLog[]
  financeEntries: FinanceEntry[]
  alarm: AlarmConfig
  pomodoro: PomodoroConfig
  pomodoroStats: PomodoroDailyStat[]
}

