import React, { useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Circle,
  ExternalLink,
  Pin,
  Plus,
  Sparkles,
  Target,
} from 'lucide-react'
import {
  EmptyState,
  LinkedResourcePills,
  LiveCountdown,
  PageHeader,
  PriorityBadge,
  Surface,
  TagBadge,
} from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { IELTS_SKILL_META } from '../repositories/defaults'
import type { TaskCategory, TaskPriority } from '../types/os'
import { formatShortDateTime, isOverdue, toLocalDateTimeInput } from '../utils/date'
import { ResourceIcon } from '../utils/icons'

export function CommandCenter() {
  const {
    snapshot,
    briefing,
    setActiveModule,
    setTaskStatus,
    addTask,
    togglePinResource,
    setAssistantDrawerOpen,
    loadSandboxData,
    openResourceLinker,
    updateTask,
  } = useOS()

  const [quickTitle, setQuickTitle] = useState('')
  const [quickCategory, setQuickCategory] = useState<TaskCategory>('AI Engineer')
  const [quickPriority, setQuickPriority] = useState<TaskPriority>('P1')

  const openTasks = snapshot.tasks.filter((t) => t.status !== 'done')
  const doneTasks = snapshot.tasks.filter((t) => t.status === 'done')
  const pinnedResources = snapshot.resources.filter((r) => r.pinned)
  const upcomingExams = [...snapshot.exams]
    .filter((e) => new Date(e.dateTime).getTime() > Date.now())
    .sort((a, b) => a.dateTime.localeCompare(b.dateTime))

  const scoredGoals = snapshot.ieltsGoals.filter((g) => g.currentBand !== null)
  const avgIelts =
    scoredGoals.length > 0
      ? (
          Math.round(
            (scoredGoals.reduce((s, g) => s + (g.currentBand ?? 0), 0) / scoredGoals.length) *
              2,
          ) / 2
        ).toFixed(1)
      : '—'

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
      subtasks: [],
      resourceIds: [],
    })
    setQuickTitle('')
  }

  const isBrandNewWorkspace =
    snapshot.tasks.length === 0 &&
    snapshot.resources.length === 0 &&
    snapshot.courses.length === 0 &&
    snapshot.exams.length === 0 &&
    snapshot.ieltsLogs.length === 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Command Center"
        subtitle={`Trung tâm điều hành · ${new Date().toLocaleDateString('vi-VN', {
          weekday: 'long',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}`}
        actions={
          <>
            {isBrandNewWorkspace && (
              <button
                type="button"
                onClick={() => void loadSandboxData()}
                className="rounded-lg border border-zinc-300 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
              >
                Tải dữ liệu thử nghiệm (không URL giả)
              </button>
            )}
            <button
              type="button"
              onClick={() => setAssistantDrawerOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Bot className="h-3.5 w-3.5" />
              Daniel Briefing
            </button>
          </>
        }
      />

      {/* Daniel Mission & Next Best Action */}
      {briefing && (
        <div className="grid gap-4 lg:grid-cols-3">
          <Surface className="p-5 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                <Target className="h-3.5 w-3.5" />
                Today&apos;s Mission
              </div>
              <span className="text-[11px] text-zinc-400">{briefing.providerLabel}</span>
            </div>
            <p className="mt-2 text-base font-medium text-zinc-900 dark:text-zinc-50">
              {briefing.todaysMission}
            </p>
            <ul className="mt-3 space-y-1.5 border-t border-zinc-200 pt-3 text-xs text-zinc-600 dark:border-zinc-800 dark:text-zinc-400">
              {briefing.dailyBriefing.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </Surface>

          <Surface className="flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
                  <Sparkles className="h-3.5 w-3.5" />
                  Next Best Action
                </span>
                <TagBadge
                  tone={
                    briefing.nextBestAction.urgency === 'critical'
                      ? 'red'
                      : briefing.nextBestAction.urgency === 'high'
                        ? 'amber'
                        : 'neutral'
                  }
                >
                  {briefing.nextBestAction.urgency}
                </TagBadge>
              </div>
              <h2 className="mt-2 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                {briefing.nextBestAction.title}
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                {briefing.nextBestAction.subtitle}
              </p>
              <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                {briefing.nextBestAction.reason}
              </p>
              {briefing.nextBestAction.resourceIds.length > 0 && (
                <div className="mt-3">
                  <LinkedResourcePills resourceIds={briefing.nextBestAction.resourceIds} />
                </div>
              )}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveModule(briefing.nextBestAction.module)}
                className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Mở ngay <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {briefing.nextBestAction.taskId && (
                <button
                  type="button"
                  onClick={() => setTaskStatus(briefing.nextBestAction.taskId!, 'done')}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  Hoàn thành
                </button>
              )}
            </div>
          </Surface>
        </div>
      )}

      {/* Telemetry KPI Strip */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Task đang mở</div>
          <div className="font-mono-num mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {openTasks.length}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {briefing?.overdueTasks.length ?? 0} quá hạn · {doneTasks.length} đã xong
          </div>
        </Surface>

        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Kỳ thi sắp tới</div>
          <div className="font-mono-num mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {upcomingExams.length}
          </div>
          <div className="mt-1 truncate text-[11px] text-zinc-500">
            {upcomingExams[0] ? upcomingExams[0].title : 'Chưa có lịch thi'}
          </div>
        </Surface>

        <Surface className="p-4">
          <div className="text-xs text-zinc-500">IELTS Band hiện tại</div>
          <div className="font-mono-num mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {avgIelts}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            {snapshot.ieltsLogs.length} buổi luyện đã ghi
          </div>
        </Surface>

        <Surface className="p-4">
          <div className="text-xs text-zinc-500">Tài nguyên đã ghim</div>
          <div className="font-mono-num mt-1 text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            {pinnedResources.length}
          </div>
          <div className="mt-1 text-[11px] text-zinc-500">
            Tổng {snapshot.resources.length} URL trong Vault
          </div>
        </Surface>
      </div>

      {/* Quick Capture */}
      <Surface className="p-3.5">
        <form onSubmit={handleQuickAdd} className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <input
            type="text"
            value={quickTitle}
            onChange={(e) => setQuickTitle(e.target.value)}
            placeholder="Thêm nhanh task hôm nay (ví dụ: Luyện IELTS Writing Task 2)..."
            className="flex-1 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <div className="flex items-center gap-2">
            <select
              value={quickCategory}
              onChange={(e) => setQuickCategory(e.target.value as TaskCategory)}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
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
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              <option value="P0">P0</option>
              <option value="P1">P1</option>
              <option value="P2">P2</option>
              <option value="P3">P3</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm
            </button>
          </div>
        </form>
      </Surface>

      {/* Main Split Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Active Tasks & Deadlines */}
        <div className="space-y-6 lg:col-span-7">
          <Surface className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Công việc cần xử lý
              </h2>
              <button
                type="button"
                onClick={() => setActiveModule('tasks')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                Mở Task Manager →
              </button>
            </div>

            {openTasks.length === 0 ? (
              <EmptyState
                icon={<CheckCircle2 className="h-5 w-5" />}
                title="Không có task nào đang mở"
                description="Thêm task bằng ô nhập nhanh phía trên hoặc mở Task Manager để lập kế hoạch chi tiết."
              />
            ) : (
              <div className="space-y-2.5">
                {openTasks.slice(0, 7).map((task) => {
                  const overdue = isOverdue(task.deadline)
                  return (
                    <div
                      key={task.id}
                      className="rounded-lg border border-zinc-200 p-3 transition hover:border-zinc-300 dark:border-zinc-800 dark:hover:border-zinc-700"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-start gap-2.5">
                          <button
                            type="button"
                            onClick={() => setTaskStatus(task.id, 'done')}
                            title="Đánh dấu hoàn thành"
                            className="mt-0.5 text-zinc-400 hover:text-emerald-500"
                          >
                            <Circle className="h-4 w-4" />
                          </button>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                              {task.title}
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
                              <PriorityBadge priority={task.priority} />
                              <TagBadge>{task.category}</TagBadge>
                              {task.deadline && (
                                <span
                                  className={`font-mono-num text-[11px] ${
                                    overdue
                                      ? 'font-medium text-red-500'
                                      : 'text-zinc-500 dark:text-zinc-400'
                                  }`}
                                >
                                  {overdue ? 'Quá hạn · ' : ''}
                                  {formatShortDateTime(task.deadline)}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2.5 pl-6">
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
                    </div>
                  )
                })}
              </div>
            )}
          </Surface>

          {/* Pinned Resources */}
          <Surface className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <Pin className="h-3.5 w-3.5" />
                Tài nguyên đã ghim
              </h2>
              <button
                type="button"
                onClick={() => setActiveModule('vault')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                Mở Knowledge Vault →
              </button>
            </div>

            {pinnedResources.length === 0 ? (
              <EmptyState
                icon={<Pin className="h-5 w-5" />}
                title="Chưa có tài nguyên nào được ghim"
                description="Thêm Google Docs, Notion, GitHub hoặc PDF trong Knowledge Vault và ghim để truy cập chỉ bằng 1 click."
                action={
                  <button
                    type="button"
                    onClick={() => setActiveModule('vault')}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Thêm tài nguyên
                  </button>
                }
              />
            ) : (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {pinnedResources.map((res) => (
                  <div
                    key={res.id}
                    className="flex items-center justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <a
                      href={res.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-0 flex-1 items-center gap-2.5 hover:opacity-80"
                    >
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                        <ResourceIcon icon={res.icon} className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                          {res.title}
                        </div>
                        <div className="truncate text-[11px] text-zinc-500">
                          {res.type} · {res.category}
                        </div>
                      </div>
                    </a>
                    <div className="ml-2 flex items-center gap-1">
                      <a
                        href={res.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                      <button
                        type="button"
                        onClick={() => togglePinResource(res.id)}
                        title="Bỏ ghim"
                        className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800"
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Surface>
        </div>

        {/* Right Column: Live Exam Countdowns + At-Risk + Goal Progress */}
        <div className="space-y-6 lg:col-span-5">
          <Surface className="p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <CalendarClock className="h-4 w-4" />
                Countdown Lịch thi
              </h2>
              <button
                type="button"
                onClick={() => setActiveModule('university')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                University Hub →
              </button>
            </div>

            {upcomingExams.length === 0 ? (
              <EmptyState
                icon={<CalendarClock className="h-5 w-5" />}
                title="Chưa có lịch thi sắp tới"
                description="Thêm môn học và lịch thi trong University Hub để bật đồng hồ đếm ngược thời gian thực."
                action={
                  <button
                    type="button"
                    onClick={() => setActiveModule('university')}
                    className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Thêm lịch thi
                  </button>
                }
              />
            ) : (
              <div className="space-y-3">
                {upcomingExams.slice(0, 4).map((exam) => {
                  const course = snapshot.courses.find((c) => c.id === exam.courseId)
                  return (
                    <div
                      key={exam.id}
                      className="rounded-lg border border-zinc-200 p-3.5 dark:border-zinc-800"
                    >
                      <div className="mb-2 flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {exam.title}
                          </div>
                          <div className="text-[11px] text-zinc-500">
                            {course ? `${course.code} · ${course.name}` : 'Chưa gán môn'} ·{' '}
                            {formatShortDateTime(exam.dateTime)}
                          </div>
                        </div>
                      </div>
                      <LiveCountdown targetDateTime={exam.dateTime} />
                    </div>
                  )
                })}
                {upcomingExams.length > 4 && (
                  <button
                    type="button"
                    onClick={() => setActiveModule('university')}
                    className="w-full rounded-lg border border-dashed border-zinc-300 py-2 text-center text-xs text-zinc-500 hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-800 dark:hover:text-zinc-200"
                  >
                    Xem thêm {upcomingExams.length - 4} kỳ thi khác trong University Hub →
                  </button>
                )}
              </div>
            )}
          </Surface>

          {/* At-Risk Alerts */}
          <Surface className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-1.5 text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                <AlertTriangle className="h-4 w-4 text-amber-500" />
                Mục tiêu cần chú ý
              </h2>
            </div>
            {!briefing || briefing.atRiskGoals.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Chưa phát hiện mục tiêu nào có dấu hiệu chậm tiến độ.
              </p>
            ) : (
              <div className="space-y-2">
                {briefing.atRiskGoals.map((risk) => (
                  <button
                    key={risk.id}
                    type="button"
                    onClick={() => setActiveModule(risk.module)}
                    className="block w-full rounded-lg border border-amber-500/30 bg-amber-500/5 p-3 text-left transition hover:bg-amber-500/10"
                  >
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {risk.title}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {risk.reason}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </Surface>

          {/* IELTS & AI Progress Snapshot */}
          <Surface className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Tiến độ mục tiêu
              </h2>
              <button
                type="button"
                onClick={() => setActiveModule('ielts')}
                className="text-xs font-medium text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200"
              >
                IELTS Hub →
              </button>
            </div>
            <div className="space-y-2.5">
              {snapshot.ieltsGoals.map((g) => {
                const pct =
                  g.currentBand !== null
                    ? Math.min(100, Math.round((g.currentBand / g.targetBand) * 100))
                    : 0
                return (
                  <div key={g.skill}>
                    <div className="mb-1 flex justify-between text-xs">
                      <span className="text-zinc-600 dark:text-zinc-400">
                        {IELTS_SKILL_META[g.skill].label}
                      </span>
                      <span className="font-mono-num font-medium text-zinc-900 dark:text-zinc-100">
                        {g.currentBand ?? '—'} / {g.targetBand.toFixed(1)}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                      <div
                        className="h-full rounded-full bg-zinc-900 transition-all dark:bg-zinc-100"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </Surface>
        </div>
      </div>
    </div>
  )
}

