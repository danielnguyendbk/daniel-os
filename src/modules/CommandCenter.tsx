import React, { useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Bot,
  Calendar,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  ExternalLink,
  Flame,
  Folder,
  GraduationCap,
  MapPin,
  Pin,
  Plus,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  Zap,
} from 'lucide-react'
import {
  EmptyState,
  LinkedResourcePills,
  LiveCountdown,
  Surface,
  TagBadge,
} from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type { TaskCategory, TaskPriority } from '../types/os'
import {
  formatShortDateTime,
  getCountdownParts,
  getLastNDaysKeys,
  isOverdue,
  parseDateSafe,
  toLocalDateKey,
  toLocalDateTimeInput,
} from '../utils/date'
import { ResourceIcon } from '../utils/icons'

function getTimeGreeting(date: Date): string {
  const h = date.getHours()
  if (h < 12) return 'Chào buổi sáng'
  if (h < 18) return 'Chào buổi chiều'
  return 'Chào buổi tối'
}

function QuoteCardMountainSvg() {
  return (
    <svg
      viewBox="0 0 420 120"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 bottom-0 h-28 w-full select-none opacity-35 dark:opacity-50"
    >
      <defs>
        <linearGradient id="quote-mt" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#06120c" stopOpacity="0.9" />
        </linearGradient>
      </defs>
      <path
        d="M0 105 L75 55 L140 85 L210 38 L285 78 L350 48 L420 82 L420 120 L0 120 Z"
        fill="url(#quote-mt)"
      />
      <path
        d="M0 105 L75 55 L140 85 L210 38 L285 78 L350 48 L420 82"
        stroke="#34d399"
        strokeOpacity="0.25"
        strokeWidth="1"
      />
    </svg>
  )
}

export function CommandCenter() {
  const {
    snapshot,
    briefing,
    setActiveModule,
    openVaultCategory,
    setTaskStatus,
    addTask,
    setAssistantDrawerOpen,
    loadSandboxData,
    openResourceLinker,
    updateTask,
  } = useOS()

  const [showQuickAdd, setShowQuickAdd] = useState(false)
  const [quickTitle, setQuickTitle] = useState('')
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('AI Engineer')
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('P1')
  const [quickMinutes, setQuickMinutes] = useState('45')
  const [bottomCardTab, setBottomCardTab] = useState<'quote' | 'daniel'>('quote')

  const [miniCalMonth, setMiniCalMonth] = useState(() => {
    const n = new Date()
    return new Date(n.getFullYear(), n.getMonth(), 1)
  })

  const [nowSnapshot] = useState(() => new Date())
  const todayKey = toLocalDateKey(nowSnapshot)

  // Task KPIs
  const missionTasks = useMemo(() => {
    const todayOrOverdue = snapshot.tasks.filter((t) => {
      if (t.status !== 'done') return true
      if (t.completedAt && toLocalDateKey(new Date(t.completedAt)) === todayKey) return true
      return false
    })
    return todayOrOverdue.slice(0, 6)
  }, [snapshot.tasks, todayKey])

  const missionDone = missionTasks.filter((t) => t.status === 'done').length
  const missionTotal = missionTasks.length
  const missionPct = missionTotal > 0 ? Math.round((missionDone / missionTotal) * 100) : 0

  // Upcoming exams
  const upcomingExams = useMemo(
    () =>
      [...snapshot.exams]
        .filter((e) => new Date(e.dateTime).getTime() > nowSnapshot.getTime())
        .sort((a, b) => a.dateTime.localeCompare(b.dateTime)),
    [snapshot.exams, nowSnapshot],
  )
  const nearestExam = upcomingExams[0]
  const nearestExamCourse = nearestExam
    ? snapshot.courses.find((c) => c.id === nearestExam.courseId)
    : undefined
  const nearestExamDays = nearestExam
    ? getCountdownParts(nearestExam.dateTime, nowSnapshot.getTime()).days
    : null

  // Habit streak calculation (consecutive days with >= 1 check-in ending today or yesterday)
  const habitStreakDays = useMemo(() => {
    const allDates = new Set<string>()
    for (const h of snapshot.habits) {
      for (const d of h.completedDates) allDates.add(d)
    }
    if (allDates.size === 0) return 0
    let streak = 0
    const cursor = new Date(nowSnapshot)
    if (!allDates.has(toLocalDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1)
    }
    while (allDates.has(toLocalDateKey(cursor))) {
      streak += 1
      cursor.setDate(cursor.getDate() - 1)
    }
    return streak
  }, [snapshot.habits, nowSnapshot])

  // Goal progress metrics
  const ieltsPct = useMemo(() => {
    const scored = snapshot.ieltsGoals.filter((g) => g.currentBand !== null)
    if (scored.length === 0) return 0
    const ratios = scored.map((g) => Math.min(1, (g.currentBand ?? 0) / g.targetBand))
    return Math.round((ratios.reduce((a, b) => a + b, 0) / ratios.length) * 100)
  }, [snapshot.ieltsGoals])

  const ieltsTargetOverall = useMemo(() => {
    const avg =
      snapshot.ieltsGoals.reduce((s, g) => s + g.targetBand, 0) /
      Math.max(1, snapshot.ieltsGoals.length)
    return (Math.round(avg * 2) / 2).toFixed(1)
  }, [snapshot.ieltsGoals])

  const semesterPct = useMemo(() => {
    const uniTasks = snapshot.tasks.filter((t) => t.category === 'University')
    const total = snapshot.assignments.length + uniTasks.length
    if (total === 0) return 0
    const done =
      snapshot.assignments.filter((a) => a.status === 'done').length +
      uniTasks.filter((t) => t.status === 'done').length
    return Math.round((done / total) * 100)
  }, [snapshot.assignments, snapshot.tasks])

  const aiPct = useMemo(() => {
    if (snapshot.aiRoadmap.length === 0) return 0
    const done = snapshot.aiRoadmap.filter((x) => x.completed).length
    return Math.round((done / snapshot.aiRoadmap.length) * 100)
  }, [snapshot.aiRoadmap])

  const researchPct = useMemo(() => {
    if (snapshot.researchProjects.length === 0) return 0
    const scoreMap = {
      Idea: 20,
      Literature: 40,
      Experiment: 65,
      Writing: 85,
      Submitted: 100,
    }
    const sum = snapshot.researchProjects.reduce((acc, rp) => acc + scoreMap[rp.stage], 0)
    return Math.round(sum / snapshot.researchProjects.length)
  }, [snapshot.researchProjects])

  const monthlyGoalPct = useMemo(() => {
    const parts: number[] = []
    if (snapshot.tasks.length > 0) {
      parts.push(
        Math.round(
          (snapshot.tasks.filter((t) => t.status === 'done').length / snapshot.tasks.length) * 100,
        ),
      )
    }
    if (snapshot.aiRoadmap.length > 0) parts.push(aiPct)
    if (snapshot.ieltsLogs.length > 0) parts.push(ieltsPct)
    if (parts.length === 0) return 0
    return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length)
  }, [snapshot.tasks, snapshot.aiRoadmap.length, snapshot.ieltsLogs.length, aiPct, ieltsPct])

  // Mini Calendar Days (dynamic 5 or 6 rows so end-of-month dates like Nov 30 are never clipped)
  const miniCalDays = useMemo(() => {
    const y = miniCalMonth.getFullYear()
    const m = miniCalMonth.getMonth()
    const first = new Date(y, m, 1)
    const offset = (first.getDay() + 6) % 7
    const daysInMonth = new Date(y, m + 1, 0).getDate()
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7
    const start = new Date(y, m, 1 - offset)
    const cells: Date[] = []
    for (let i = 0; i < totalCells; i++) {
      const d = new Date(start)
      d.setDate(start.getDate() + i)
      cells.push(d)
    }
    return cells
  }, [miniCalMonth])

  const eventDateSet = useMemo(() => {
    const set = new Set<string>()
    for (const e of snapshot.exams) {
      const d = parseDateSafe(e.dateTime)
      if (d) set.add(toLocalDateKey(d))
    }
    for (const t of snapshot.tasks) {
      const d = parseDateSafe(t.deadline)
      if (d) set.add(toLocalDateKey(d))
    }
    for (const a of snapshot.assignments) {
      const d = parseDateSafe(a.deadline)
      if (d) set.add(toLocalDateKey(d))
    }
    return set
  }, [snapshot.exams, snapshot.tasks, snapshot.assignments])

  // Resource categories summary for bottom-right bento
  const resourceCategories = useMemo(() => {
    const counts = new Map<string, number>()
    for (const r of snapshot.resources) {
      const cat = r.category || 'General'
      counts.set(cat, (counts.get(cat) ?? 0) + 1)
    }
    const defaults = ['IELTS', 'University', 'AI Engineer', 'Research', 'Career']
    const entries: { category: string; count: number }[] = []
    const seen = new Set<string>()
    for (const [cat, count] of counts.entries()) {
      entries.push({ category: cat, count })
      seen.add(cat)
    }
    for (const def of defaults) {
      if (!seen.has(def) && entries.length < 5) {
        entries.push({ category: def, count: 0 })
      }
    }
    return entries.slice(0, 5)
  }, [snapshot.resources])

  const pinnedResources = snapshot.resources.filter((r) => r.pinned)

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault()
    if (!quickTitle.trim()) return
    addTask({
      title: quickTitle.trim(),
      description: '',
      category: quickCategory,
      priority: quickPriority,
      status: 'todo',
      deadline: toLocalDateTimeInput(new Date(Date.now() + 8 * 3600 * 1000)),
      recurrence: 'none',
      estimatedMinutes: Number(quickMinutes) || 30,
      subtasks: [],
      resourceIds: [],
    })
    setQuickTitle('')
    setShowQuickAdd(false)
  }

  const isBrandNewWorkspace =
    snapshot.tasks.length === 0 &&
    snapshot.resources.length === 0 &&
    snapshot.courses.length === 0 &&
    snapshot.exams.length === 0 &&
    snapshot.ieltsLogs.length === 0

  const last7Keys = useMemo(() => new Set(getLastNDaysKeys(7, nowSnapshot)), [nowSnapshot])
  const tasksDone7d = snapshot.tasks.filter((t) => {
    if (t.status !== 'done' || !t.completedAt) return false
    const d = parseDateSafe(t.completedAt)
    return d ? last7Keys.has(toLocalDateKey(d)) : false
  }).length

  return (
    <div className="space-y-5">
      {/* Greeting Hero Strip */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-emerald-50 sm:text-[28px]">
            {getTimeGreeting(nowSnapshot)},{' '}
            <span className="text-emerald-600 dark:text-emerald-400">
              {snapshot.settings.ownerName}
            </span>
          </h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-emerald-100/65">
            {briefing?.todaysMission || 'Tập trung hôm nay, tiến gần hơn tới mục tiêu lớn.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isBrandNewWorkspace && (
            <button
              type="button"
              onClick={() => void loadSandboxData()}
              className="rounded-xl border border-emerald-500/25 bg-white/80 px-3 py-1.5 text-xs font-medium text-emerald-800 hover:bg-emerald-50 dark:bg-black/35 dark:text-emerald-200 dark:hover:bg-emerald-950/60"
            >
              Tải dữ liệu thử nghiệm
            </button>
          )}
          <button
            type="button"
            onClick={() => setAssistantDrawerOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-400/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/25 dark:text-emerald-200"
          >
            <Bot className="h-3.5 w-3.5" />
            Daniel Briefing
          </button>
        </div>
      </div>

      {/* Row 1: 5-Column KPI Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Surface className="flex items-center gap-3 p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Target className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-zinc-500 dark:text-emerald-100/55">Task hôm nay</div>
            <div className="font-mono-num text-lg font-bold text-zinc-900 dark:text-emerald-50">
              {missionDone} <span className="text-sm font-normal text-zinc-400">/ {missionTotal}</span>
            </div>
          </div>
        </Surface>

        <Surface className="flex items-center gap-3 p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-zinc-500 dark:text-emerald-100/55">Kỳ thi sắp tới</div>
            <div className="font-mono-num text-lg font-bold text-zinc-900 dark:text-emerald-50">
              {nearestExamDays !== null ? `${nearestExamDays} ngày` : '—'}
            </div>
          </div>
        </Surface>

        <Surface className="flex items-center gap-3 p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Trophy className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-zinc-500 dark:text-emerald-100/55">Mục tiêu chung</div>
            <div className="font-mono-num text-lg font-bold text-zinc-900 dark:text-emerald-50">
              {monthlyGoalPct}%
            </div>
          </div>
        </Surface>

        <Surface className="flex items-center gap-3 p-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <Flame className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-zinc-500 dark:text-emerald-100/55">Chuỗi thói quen</div>
            <div className="font-mono-num text-lg font-bold text-zinc-900 dark:text-emerald-50">
              {habitStreakDays} ngày
            </div>
          </div>
        </Surface>

        <Surface className="col-span-2 flex items-center gap-3 p-3.5 sm:col-span-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] text-zinc-500 dark:text-emerald-100/55">Hiệu suất tuần</div>
            <div className="font-mono-num text-lg font-bold text-emerald-600 dark:text-emerald-400">
              {briefing ? `${briefing.weeklyReview.completionRatePercent}%` : '0%'}{' '}
              <span className="text-xs font-normal text-zinc-500 dark:text-emerald-200/60">
                ({tasksDone7d} xong)
              </span>
            </div>
          </div>
        </Surface>
      </div>

      {/* Row 2: 3-Column Bento Grid */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        {/* LEFT COLUMN: Today's Mission */}
        <Surface className="p-5 lg:col-span-4">
          <div>
            <div className="mb-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                  <CalendarClock className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                    Today&apos;s Mission
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-emerald-200/55">
                    Những việc ưu tiên trong ngày.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowQuickAdd((v) => !v)}
                className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" /> Thêm task
              </button>
            </div>

            {showQuickAdd && (
              <form
                onSubmit={handleQuickAdd}
                className="mb-3 space-y-2 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3"
              >
                <input
                  type="text"
                  required
                  value={quickTitle}
                  onChange={(e) => setQuickTitle(e.target.value)}
                  placeholder="Tên công việc mới..."
                  className="w-full rounded-lg border border-emerald-500/20 bg-white px-2.5 py-1.5 text-xs focus:outline-none dark:bg-black/40"
                />
                <div className="flex flex-wrap items-center gap-1.5">
                  <select
                    value={quickCategory}
                    onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
                    className="rounded-lg border border-emerald-500/20 bg-white px-2 py-1 text-[11px] dark:bg-black/40"
                  >
                    <option value="AI Engineer">AI Engineer</option>
                    <option value="IELTS">IELTS</option>
                    <option value="University">University</option>
                    <option value="Research">Research</option>
                    <option value="Career">Career</option>
                    <option value="Health">Health</option>
                    <option value="Personal">Personal</option>
                  </select>
                  <select
                    value={quickPriority}
                    onChange={(e) => setQuickPriority(e.target.value as TaskPriority)}
                    className="rounded-lg border border-emerald-500/20 bg-white px-2 py-1 text-[11px] dark:bg-black/40"
                  >
                    <option value="P0">P0</option>
                    <option value="P1">P1</option>
                    <option value="P2">P2</option>
                    <option value="P3">P3</option>
                  </select>
                  <input
                    type="number"
                    min={5}
                    value={quickMinutes}
                    onChange={(e) => setQuickMinutes(e.target.value)}
                    className="w-16 rounded-lg border border-emerald-500/20 bg-white px-2 py-1 text-[11px] dark:bg-black/40"
                    title="Phút"
                  />
                  <button
                    type="submit"
                    className="ml-auto rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-emerald-500"
                  >
                    Lưu
                  </button>
                </div>
              </form>
            )}

            {missionTasks.length === 0 ? (
              <EmptyState
                icon={<Sparkles className="h-5 w-5" />}
                title="Chưa có nhiệm vụ nào"
                description="Nhấn “+ Thêm task” hoặc vào Task Manager để thêm mục tiêu cần xử lý hôm nay."
              />
            ) : (
              <div className="space-y-2">
                {missionTasks.map((task) => {
                  const done = task.status === 'done'
                  const overdue = !done && isOverdue(task.deadline)
                  return (
                    <div
                      key={task.id}
                      className="group rounded-xl border border-emerald-950/10 bg-zinc-50/70 p-2.5 transition hover:border-emerald-500/30 dark:border-emerald-500/10 dark:bg-black/25"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => setTaskStatus(task.id, done ? 'todo' : 'done')}
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition ${
                              done
                                ? 'border-emerald-500 bg-emerald-500 text-white'
                                : 'border-zinc-400 hover:border-emerald-500 dark:border-emerald-400/40'
                            }`}
                          >
                            {done && <Check className="h-3 w-3" />}
                          </button>
                          <div className="min-w-0">
                            <div
                              className={`text-xs font-medium leading-snug ${
                                done
                                  ? 'text-zinc-400 line-through dark:text-emerald-200/40'
                                  : 'text-zinc-900 dark:text-emerald-50'
                              }`}
                            >
                              {task.title}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <TagBadge>{task.category}</TagBadge>
                              {overdue && <TagBadge tone="red">Quá hạn</TagBadge>}
                            </div>
                          </div>
                        </div>

                        {task.estimatedMinutes && (
                          <span className="font-mono-num flex shrink-0 items-center gap-1 text-[11px] text-zinc-500 dark:text-emerald-200/55">
                            <Clock className="h-3 w-3" />
                            {task.estimatedMinutes} phút
                          </span>
                        )}
                      </div>

                      {task.resourceIds.length > 0 && (
                        <div className="mt-2 pl-6">
                          <LinkedResourcePills
                            resourceIds={task.resourceIds}
                            onEditLinks={() =>
                              openResourceLinker({
                                title: `Task: ${task.title}`,
                                linkedIds: task.resourceIds,
                                defaultCategory: task.category,
                                onSave: (ids) => updateTask(task.id, { resourceIds: ids }),
                              })
                            }
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-emerald-950/10 pt-3 dark:border-emerald-500/15">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-zinc-600 dark:text-emerald-100/70">Tiến độ hôm nay</span>
              <span className="font-mono-num font-semibold text-zinc-900 dark:text-emerald-50">
                {missionDone} / {missionTotal} · {missionPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-black/45">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-400 transition-all"
                style={{ width: `${missionPct}%` }}
              />
            </div>
          </div>
        </Surface>

        {/* CENTER COLUMN: Nearest Exam Hero + Quick Access */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* Nearest Exam Emerald Hero */}
          <div className="os-hero-emerald rounded-2xl p-5">
            {nearestExam ? (
              <>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
                    <GraduationCap className="h-4 w-4" />
                    Kỳ thi gần nhất
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
                      (nearestExamDays ?? 99) <= 7
                        ? 'border-amber-400/40 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    }`}
                  >
                    {(nearestExamDays ?? 99) <= 7 ? 'Ưu tiên cao' : `${upcomingExams.length} kỳ thi`}
                  </span>
                </div>

                <h2 className="mt-2.5 text-xl font-bold tracking-tight text-zinc-900 dark:text-white">
                  {nearestExam.title}
                </h2>

                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-emerald-100/75">
                  {nearestExamCourse && (
                    <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-300">
                      {nearestExamCourse.code}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(nearestExam.dateTime).toLocaleDateString('vi-VN', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-num">
                    <Clock className="h-3.5 w-3.5" />
                    {new Date(nearestExam.dateTime).toLocaleTimeString('vi-VN', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  {nearestExam.room && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" />
                      P. {nearestExam.room}
                    </span>
                  )}
                </div>

                <div className="mt-4">
                  <LiveCountdown targetDateTime={nearestExam.dateTime} hero />
                </div>

                {upcomingExams.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setActiveModule('university')}
                    className="mt-3 w-full text-right text-[11px] font-medium text-emerald-700 hover:underline dark:text-emerald-300"
                  >
                    Xem toàn bộ {upcomingExams.length} kỳ thi →
                  </button>
                )}
              </>
            ) : (
              <div className="py-4 text-center">
                <GraduationCap className="mx-auto h-7 w-7 text-emerald-500" />
                <h2 className="mt-2 text-base font-semibold text-zinc-900 dark:text-emerald-50">
                  Chưa có kỳ thi sắp tới
                </h2>
                <p className="mt-1 text-xs text-zinc-600 dark:text-emerald-100/65">
                  Thêm lịch thi trong University Hub để bật đồng hồ đếm ngược thời gian thực.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveModule('university')}
                  className="mt-3 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                >
                  Mở University Hub
                </button>
              </div>
            )}
          </div>

          {/* Quick Access Grid */}
          <Surface className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-emerald-500" />
                <div>
                  <h2 className="text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                    Quick Access
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-emerald-200/55">
                    Truy cập nhanh tài liệu đã ghim & phân hệ.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-3 sm:grid-cols-4">
              {pinnedResources.slice(0, 6).map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`${res.title} (${res.url})`}
                  className="flex flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-zinc-50/80 p-2.5 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/15 dark:bg-black/30"
                >
                  <ResourceIcon
                    icon={res.icon}
                    className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                  />
                  <span className="mt-1.5 line-clamp-1 w-full text-[10px] font-medium text-zinc-700 dark:text-emerald-100/85">
                    {res.title}
                  </span>
                </a>
              ))}

              {/* Built-in module quick tiles when < 6 pinned resources */}
              {pinnedResources.length < 6 && (
                <button
                  type="button"
                  onClick={() => setActiveModule('university')}
                  className="flex flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-zinc-50/80 p-2.5 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/15 dark:bg-black/30"
                >
                  <CalendarClock className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="mt-1.5 text-[10px] font-medium text-zinc-700 dark:text-emerald-100/85">
                    Lịch thi
                  </span>
                </button>
              )}

              {pinnedResources.length < 5 && (
                <button
                  type="button"
                  onClick={() => setActiveModule('ielts')}
                  className="flex flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-zinc-50/80 p-2.5 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/15 dark:bg-black/30"
                >
                  <BookOpen className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="mt-1.5 text-[10px] font-medium text-zinc-700 dark:text-emerald-100/85">
                    IELTS Hub
                  </span>
                </button>
              )}

              {pinnedResources.length < 4 && (
                <button
                  type="button"
                  onClick={() => setActiveModule('ai-engineer')}
                  className="flex flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-zinc-50/80 p-2.5 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/15 dark:bg-black/30"
                >
                  <Code2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                  <span className="mt-1.5 text-[10px] font-medium text-zinc-700 dark:text-emerald-100/85">
                    AI Roadmap
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setActiveModule('vault')}
                className="flex flex-col items-center justify-center rounded-xl border border-dashed border-emerald-500/30 p-2.5 text-center text-emerald-700 transition hover:bg-emerald-500/10 dark:text-emerald-300"
              >
                <Plus className="h-5 w-5" />
                <span className="mt-1.5 text-[10px] font-medium">Thêm</span>
              </button>
            </div>
          </Surface>
        </div>

        {/* RIGHT COLUMN: Goal Progress + Mini Calendar + Upcoming Events */}
        <div className="flex flex-col gap-4 lg:col-span-4">
          {/* Goals & Progress */}
          <Surface className="p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                <Target className="h-4 w-4 text-emerald-500" />
                Mục tiêu & Tiến độ
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('analytics')}
                className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Xem chi tiết →
              </button>
            </div>
            <div className="space-y-2.5">
              {[
                { label: `IELTS Overall ${ieltsTargetOverall}+`, pct: ieltsPct },
                { label: 'Hoàn thành học kỳ', pct: semesterPct },
                { label: 'AI Engineer Roadmap', pct: aiPct },
                { label: 'Nghiên cứu & Paper', pct: researchPct },
              ].map((row) => (
                <div key={row.label} className="grid grid-cols-12 items-center gap-2 text-xs">
                  <span className="col-span-5 truncate text-zinc-700 dark:text-emerald-100/80 sm:col-span-6">
                    {row.label}
                  </span>
                  <div className="col-span-5 h-1.5 overflow-hidden rounded-full bg-zinc-200 dark:bg-black/45 sm:col-span-4">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-400"
                      style={{ width: `${row.pct}%` }}
                    />
                  </div>
                  <span className="font-mono-num col-span-2 text-right font-semibold text-zinc-900 dark:text-emerald-50">
                    {row.pct}%
                  </span>
                </div>
              ))}
            </div>
          </Surface>

          {/* Mini Calendar */}
          <Surface className="p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                <Calendar className="h-4 w-4 text-emerald-500" />
                Lịch của tôi
              </div>
              <div className="flex items-center gap-1.5 text-xs">
                <button
                  type="button"
                  onClick={() =>
                    setMiniCalMonth(
                      new Date(miniCalMonth.getFullYear(), miniCalMonth.getMonth() - 1, 1),
                    )
                  }
                  className="rounded p-0.5 hover:bg-emerald-500/15"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-0 text-center font-medium capitalize text-zinc-700 dark:text-emerald-100 sm:min-w-[92px]">
                  {miniCalMonth.toLocaleDateString('vi-VN', {
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setMiniCalMonth(
                      new Date(miniCalMonth.getFullYear(), miniCalMonth.getMonth() + 1, 1),
                    )
                  }
                  className="rounded p-0.5 hover:bg-emerald-500/15"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-medium text-zinc-400 dark:text-emerald-200/45">
              {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1 text-center font-mono-num text-[11px]">
              {miniCalDays.map((day) => {
                const key = toLocalDateKey(day)
                const inMonth = day.getMonth() === miniCalMonth.getMonth()
                const isToday = key === todayKey
                const hasEvent = eventDateSet.has(key)
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveModule('tasks')}
                    className={`relative flex h-7 flex-col items-center justify-center rounded-full transition ${
                      isToday
                        ? 'bg-emerald-500 font-bold text-white shadow-xs'
                        : inMonth
                          ? 'text-zinc-700 hover:bg-emerald-500/15 dark:text-emerald-100/85'
                          : 'text-zinc-400 opacity-35'
                    }`}
                  >
                    <span>{day.getDate()}</span>
                    {hasEvent && !isToday && (
                      <span className="absolute bottom-0.5 h-1 w-1 rounded-full bg-emerald-400" />
                    )}
                  </button>
                )
              })}
            </div>
          </Surface>

          {/* Upcoming Events */}
          <Surface className="p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                <CalendarClock className="h-4 w-4 text-emerald-500" />
                Sự kiện sắp tới
              </div>
              <span className="font-mono-num text-[11px] text-zinc-500 dark:text-emerald-200/55">
                {briefing?.upcomingDeadlines.length ?? 0} mục
              </span>
            </div>

            {!briefing || briefing.upcomingDeadlines.length === 0 ? (
              <p className="py-3 text-xs text-zinc-500 dark:text-emerald-200/55">
                Không có sự kiện hoặc deadline nào trong 7–14 ngày tới.
              </p>
            ) : (
              <div className="space-y-2">
                {briefing.upcomingDeadlines.slice(0, 3).map((ev) => {
                  const days = Math.max(0, Math.floor(ev.hoursLeft / 24))
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => setActiveModule(ev.module)}
                      className="flex w-full items-center justify-between gap-2 rounded-xl border border-emerald-950/10 bg-zinc-50/70 px-3 py-2 text-left transition hover:border-emerald-500/35 dark:border-emerald-500/15 dark:bg-black/30"
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-medium text-zinc-900 dark:text-emerald-50">
                          {ev.title}
                        </div>
                        <div className="font-mono-num text-[10px] text-zinc-500 dark:text-emerald-200/55">
                          {formatShortDateTime(ev.deadline)}
                        </div>
                      </div>
                      <span
                        className={`font-mono-num shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-medium ${
                          days <= 3
                            ? 'border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                            : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {days} ngày
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </Surface>
        </div>
      </div>

      {/* Row 3: Bottom 2-Column Bento (Quote / Daniel Briefing + Featured Resources) */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        {/* Quote & Daniel Assistant Card */}
        <Surface className="relative overflow-hidden p-5 lg:col-span-5">
          <QuoteCardMountainSvg />
          <div className="relative z-10">
            <div className="mb-3 flex items-center justify-between">
              <div className="inline-flex rounded-lg border border-emerald-500/20 bg-white/60 p-0.5 text-[11px] dark:bg-black/40">
                <button
                  type="button"
                  onClick={() => setBottomCardTab('quote')}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    bottomCardTab === 'quote'
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-600 dark:text-emerald-200/70'
                  }`}
                >
                  Quote
                </button>
                <button
                  type="button"
                  onClick={() => setBottomCardTab('daniel')}
                  className={`rounded-md px-2.5 py-1 font-medium transition ${
                    bottomCardTab === 'daniel'
                      ? 'bg-emerald-600 text-white'
                      : 'text-zinc-600 dark:text-emerald-200/70'
                  }`}
                >
                  Next Best Action
                </button>
              </div>

              {briefing && briefing.atRiskGoals.length > 0 && (
                <button
                  type="button"
                  onClick={() => setAssistantDrawerOpen(true)}
                  className="inline-flex items-center gap-1 rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] text-amber-700 dark:text-amber-300"
                >
                  <AlertTriangle className="h-3 w-3" />
                  {briefing.atRiskGoals.length} cảnh báo
                </button>
              )}
            </div>

            {bottomCardTab === 'quote' ? (
              <div className="py-2">
                <p className="text-lg font-medium italic leading-relaxed text-zinc-800 dark:text-emerald-50">
                  &ldquo;Kỷ luật hôm nay là tự do của ngày mai.&rdquo;
                </p>
                <p className="mt-2 text-xs text-zinc-500 dark:text-emerald-300/70">
                  — {snapshot.settings.ownerName} OS
                </p>
              </div>
            ) : briefing ? (
              <div>
                <div className="text-xs font-semibold text-zinc-900 dark:text-emerald-50">
                  {briefing.nextBestAction.title}
                </div>
                <p className="mt-1 text-xs text-zinc-600 dark:text-emerald-100/70">
                  {briefing.nextBestAction.reason}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveModule(briefing.nextBestAction.module)}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Thực hiện <ArrowRight className="h-3 w-3" />
                  </button>
                  <LinkedResourcePills resourceIds={briefing.nextBestAction.resourceIds} />
                </div>
              </div>
            ) : null}
          </div>
        </Surface>

        {/* Featured Resources by Category */}
        <Surface className="p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Pin className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                  Tài nguyên nổi bật
                </h2>
                <p className="text-[11px] text-zinc-500 dark:text-emerald-200/55">
                  Các tài liệu và đường dẫn theo từng chủ đề ({snapshot.resources.length} URL).
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => openVaultCategory('all')}
              className="text-xs font-medium text-emerald-600 hover:underline dark:text-emerald-400"
            >
              Quản lý tài nguyên →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
            {resourceCategories.map((cat) => (
              <button
                key={cat.category}
                type="button"
                onClick={() => openVaultCategory(cat.category)}
                className="flex flex-col items-center justify-center rounded-xl border border-emerald-950/10 bg-zinc-50/70 p-3 text-center transition hover:border-emerald-500/40 hover:bg-emerald-500/10 dark:border-emerald-500/15 dark:bg-black/30"
              >
                <Folder className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <span className="mt-2 line-clamp-1 w-full text-xs font-semibold text-zinc-900 dark:text-emerald-50">
                  {cat.category}
                </span>
                <span className="font-mono-num mt-0.5 text-[11px] text-zinc-500 dark:text-emerald-200/60">
                  {cat.count} tài liệu
                </span>
              </button>
            ))}

            <button
              type="button"
              onClick={() => openVaultCategory('all')}
              className="flex flex-col items-center justify-center rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-center text-emerald-700 transition hover:bg-emerald-500/20 dark:text-emerald-300"
            >
              <Plus className="h-5 w-5" />
              <span className="mt-2 text-xs font-medium">Thêm</span>
            </button>
          </div>

          {pinnedResources.length > 0 && (
            <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-emerald-950/10 pt-3 dark:border-emerald-500/15">
              <span className="text-[11px] text-zinc-500 dark:text-emerald-200/55">Đã ghim:</span>
              {pinnedResources.map((res) => (
                <a
                  key={res.id}
                  href={res.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-800 hover:bg-emerald-500/20 dark:text-emerald-200"
                >
                  <ResourceIcon icon={res.icon} className="h-3.5 w-3.5" />
                  <span>{res.title}</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              ))}
            </div>
          )}
        </Surface>
      </div>
    </div>
  )
}
