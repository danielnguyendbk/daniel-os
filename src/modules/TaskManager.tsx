import React, { useMemo, useState } from 'react'
import {
  Calendar,
  Check,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Edit3,
  List,
  Plus,
  Repeat,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import {
  EmptyState,
  LinkedResourcePills,
  PageHeader,
  PriorityBadge,
  Surface,
  TagBadge,
} from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type {
  RecurrenceRule,
  Subtask,
  TaskCategory,
  TaskItem,
  TaskPriority,
  TaskStatus,
} from '../types/os'
import {
  createId,
  formatShortDateTime,
  isOverdue,
  parseDateSafe,
  toLocalDateKey,
  toLocalDateTimeInput,
} from '../utils/date'

type ViewMode = 'list' | 'kanban' | 'calendar'

const CATEGORIES: TaskCategory[] = [
  'IELTS',
  'University',
  'AI Engineer',
  'Research',
  'Career',
  'Health',
  'Personal',
]

const PRIORITIES: TaskPriority[] = ['P0', 'P1', 'P2', 'P3']

const STATUS_LABELS: Record<TaskStatus, string> = {
  todo: 'Cần làm',
  in_progress: 'Đang làm',
  done: 'Hoàn thành',
}

export function TaskManager() {
  const {
    snapshot,
    addTask,
    updateTask,
    setTaskStatus,
    deleteTask,
    openResourceLinker,
  } = useOS()

  const [view, setView] = useState<ViewMode>('list')
  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')

  // Task Modal (Create / Edit)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<TaskCategory>('AI Engineer')
  const [priority, setPriority] = useState<TaskPriority>('P1')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [deadline, setDeadline] = useState('')
  const [recurrence, setRecurrence] = useState<RecurrenceRule>('none')
  const [estimatedMinutes, setEstimatedMinutes] = useState<string>('')
  const [courseId, setCourseId] = useState<string>('')
  const [subtasks, setSubtasks] = useState<Subtask[]>([])
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('')
  const [resourceIds, setResourceIds] = useState<string[]>([])

  // Calendar state
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })

  const openCreateModal = () => {
    setEditingTaskId(null)
    setTitle('')
    setDescription('')
    setCategory('AI Engineer')
    setPriority('P1')
    setStatus('todo')
    setDeadline(toLocalDateTimeInput(new Date(Date.now() + 24 * 3600 * 1000)))
    setRecurrence('none')
    setEstimatedMinutes('45')
    setCourseId('')
    setSubtasks([])
    setNewSubtaskTitle('')
    setResourceIds([])
    setModalOpen(true)
  }

  const openEditModal = (task: TaskItem) => {
    setEditingTaskId(task.id)
    setTitle(task.title)
    setDescription(task.description)
    setCategory(task.category)
    setPriority(task.priority)
    setStatus(task.status)
    setDeadline(task.deadline ?? '')
    setRecurrence(task.recurrence)
    setEstimatedMinutes(task.estimatedMinutes ? String(task.estimatedMinutes) : '')
    setCourseId(task.courseId ?? '')
    setSubtasks(task.subtasks)
    setNewSubtaskTitle('')
    setResourceIds(task.resourceIds)
    setModalOpen(true)
  }

  const handleSaveModal = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      priority,
      status,
      deadline: deadline || undefined,
      recurrence,
      estimatedMinutes: estimatedMinutes ? Number(estimatedMinutes) : undefined,
      courseId: courseId || undefined,
      subtasks,
      resourceIds,
    }
    if (editingTaskId) {
      updateTask(editingTaskId, payload)
      if (status === 'done') {
        setTaskStatus(editingTaskId, 'done')
      }
    } else {
      addTask(payload)
    }
    setModalOpen(false)
  }

  const addDraftSubtask = () => {
    if (!newSubtaskTitle.trim()) return
    setSubtasks((prev) => [
      ...prev,
      { id: createId('sub'), title: newSubtaskTitle.trim(), done: false },
    ])
    setNewSubtaskTitle('')
  }

  const toggleTaskSubtask = (task: TaskItem, subId: string) => {
    updateTask(task.id, {
      subtasks: task.subtasks.map((s) => (s.id === subId ? { ...s, done: !s.done } : s)),
    })
  }

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return snapshot.tasks.filter((t) => {
      if (filterCategory !== 'all' && t.category !== filterCategory) return false
      if (filterPriority !== 'all' && t.priority !== filterPriority) return false
      if (filterStatus !== 'all' && t.status !== filterStatus) return false
      if (q) {
        const matchText =
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
        if (!matchText) return false
      }
      return true
    })
  }, [snapshot.tasks, search, filterCategory, filterPriority, filterStatus])

  // Calendar grid days
  const calendarDays = useMemo(() => {
    const year = calendarMonth.getFullYear()
    const month = calendarMonth.getMonth()
    const firstDayOfMonth = new Date(year, month, 1)
    const startOffset = (firstDayOfMonth.getDay() + 6) % 7 // Monday first
    const startDate = new Date(year, month, 1 - startOffset)
    const cells: Date[] = []
    for (let i = 0; i < 42; i++) {
      const d = new Date(startDate)
      d.setDate(startDate.getDate() + i)
      cells.push(d)
    }
    return cells
  }, [calendarMonth])

  return (
    <div className="space-y-5">
      <PageHeader
        title="Task Manager"
        subtitle="Quản lý công việc, subtasks, lịch lặp lại, Kanban, Calendar và liên kết tài nguyên."
        actions={
          <>
            <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
              {(
                [
                  { id: 'list', label: 'Danh sách', icon: <List className="h-3.5 w-3.5" /> },
                  { id: 'kanban', label: 'Kanban', icon: <Columns3 className="h-3.5 w-3.5" /> },
                  { id: 'calendar', label: 'Lịch', icon: <Calendar className="h-3.5 w-3.5" /> },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setView(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition ${
                    view === tab.id
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              <Plus className="h-3.5 w-3.5" />
              Tạo Task
            </button>
          </>
        }
      />

      {/* Filter Bar */}
      <Surface className="flex flex-col gap-2.5 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 w-full flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950 sm:min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm task theo tiêu đề, mô tả..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="all">Tất cả danh mục</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          value={filterPriority}
          onChange={(e) => setFilterPriority(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="all">Mọi độ ưu tiên</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="all">Mọi trạng thái</option>
          <option value="todo">Cần làm</option>
          <option value="in_progress">Đang làm</option>
          <option value="done">Hoàn thành</option>
        </select>
      </Surface>

      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="space-y-2.5">
          {filteredTasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare className="h-5 w-5" />}
              title="Chưa có task nào phù hợp"
              description="Tạo task mới và liên kết với Google Docs, Notion hoặc GitHub để xử lý công việc nhanh hơn."
              action={
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  + Tạo Task đầu tiên
                </button>
              }
            />
          ) : (
            filteredTasks.map((task) => {
              const overdue = task.status !== 'done' && isOverdue(task.deadline)
              const doneSub = task.subtasks.filter((s) => s.done).length
              return (
                <Surface key={task.id} className="p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          setTaskStatus(task.id, task.status === 'done' ? 'todo' : 'done')
                        }
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                          task.status === 'done'
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-zinc-300 hover:border-zinc-500 dark:border-zinc-700'
                        }`}
                      >
                        {task.status === 'done' && <Check className="h-3.5 w-3.5" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`text-sm font-semibold ${
                              task.status === 'done'
                                ? 'text-zinc-400 line-through'
                                : 'text-zinc-900 dark:text-zinc-100'
                            }`}
                          >
                            {task.title}
                          </span>
                          <PriorityBadge priority={task.priority} />
                          <TagBadge>{task.category}</TagBadge>
                          <TagBadge
                            tone={
                              task.status === 'done'
                                ? 'emerald'
                                : task.status === 'in_progress'
                                  ? 'indigo'
                                  : 'neutral'
                            }
                          >
                            {STATUS_LABELS[task.status]}
                          </TagBadge>
                          {task.recurrence !== 'none' && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                              <Repeat className="h-3 w-3" />
                              {task.recurrence}
                            </span>
                          )}
                        </div>

                        {task.description && (
                          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {task.description}
                          </p>
                        )}

                        <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                          {task.deadline && (
                            <span className={`font-mono-num ${overdue ? 'font-medium text-red-500' : ''}`}>
                              Hạn: {formatShortDateTime(task.deadline)}
                            </span>
                          )}
                          {task.estimatedMinutes && (
                            <span className="font-mono-num">~{task.estimatedMinutes} phút</span>
                          )}
                          {task.subtasks.length > 0 && (
                            <span className="font-mono-num">
                              Subtasks: {doneSub}/{task.subtasks.length}
                            </span>
                          )}
                        </div>

                        {/* Subtasks inline */}
                        {task.subtasks.length > 0 && (
                          <div className="mt-2.5 space-y-1 border-l-2 border-zinc-200 pl-3 dark:border-zinc-800">
                            {task.subtasks.map((sub) => (
                              <label
                                key={sub.id}
                                className="flex cursor-pointer items-center gap-2 text-xs text-zinc-600 dark:text-zinc-300"
                              >
                                <input
                                  type="checkbox"
                                  checked={sub.done}
                                  onChange={() => toggleTaskSubtask(task, sub.id)}
                                  className="rounded border-zinc-300 dark:border-zinc-700"
                                />
                                <span className={sub.done ? 'text-zinc-400 line-through' : ''}>
                                  {sub.title}
                                </span>
                              </label>
                            ))}
                          </div>
                        )}

                        {/* Linked resources */}
                        <div className="mt-3">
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
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <select
                        value={task.status}
                        onChange={(e) => setTaskStatus(task.id, e.target.value as TaskStatus)}
                        className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                      >
                        <option value="todo">Cần làm</option>
                        <option value="in_progress">Đang làm</option>
                        <option value="done">Hoàn thành</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => openEditModal(task)}
                        title="Chỉnh sửa task"
                        className="rounded-md p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteTask(task.id)}
                        title="Xóa task"
                        className="rounded-md p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </Surface>
              )
            })
          )}
        </div>
      )}

      {/* KANBAN VIEW */}
      {view === 'kanban' && (
        <div className="grid gap-4 lg:grid-cols-3">
          {(['todo', 'in_progress', 'done'] as TaskStatus[]).map((col) => {
            const colTasks = filteredTasks.filter((t) => t.status === col)
            return (
              <Surface
                key={col}
                className="flex min-h-[380px] flex-col p-3.5"
              >
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    const taskId = e.dataTransfer.getData('text/plain')
                    if (taskId) setTaskStatus(taskId, col)
                  }}
                  className="flex flex-1 flex-col"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-zinc-200 pb-2 dark:border-zinc-800">
                    <span className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
                      {STATUS_LABELS[col]}
                    </span>
                    <span className="font-mono-num rounded bg-zinc-100 px-1.5 py-0.5 text-[11px] dark:bg-zinc-800">
                      {colTasks.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-2.5">
                    {colTasks.map((task) => (
                      <div
                        key={task.id}
                        draggable
                        onDragStart={(e) => e.dataTransfer.setData('text/plain', task.id)}
                        className="cursor-grab rounded-lg border border-zinc-200 bg-zinc-50/70 p-3 active:cursor-grabbing dark:border-zinc-800 dark:bg-zinc-950/80"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {task.title}
                          </span>
                          <PriorityBadge priority={task.priority} />
                        </div>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] text-zinc-500">
                          <span>{task.category}</span>
                          {task.deadline && (
                            <span className="font-mono-num">
                              {formatShortDateTime(task.deadline)}
                            </span>
                          )}
                        </div>
                        <div className="mt-2">
                          <LinkedResourcePills resourceIds={task.resourceIds} />
                        </div>
                        <div className="mt-2.5 flex items-center justify-between border-t border-zinc-200 pt-2 dark:border-zinc-800">
                          <div className="flex gap-1">
                            {col !== 'todo' && (
                              <button
                                type="button"
                                onClick={() => setTaskStatus(task.id, 'todo')}
                                className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                              >
                                Todo
                              </button>
                            )}
                            {col !== 'in_progress' && (
                              <button
                                type="button"
                                onClick={() => setTaskStatus(task.id, 'in_progress')}
                                className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                              >
                                Doing
                              </button>
                            )}
                            {col !== 'done' && (
                              <button
                                type="button"
                                onClick={() => setTaskStatus(task.id, 'done')}
                                className="rounded border border-zinc-200 px-1.5 py-0.5 text-[10px] hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                              >
                                Done
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => openEditModal(task)}
                            className="text-[11px] text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
                          >
                            Sửa
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </Surface>
            )
          })}
        </div>
      )}

      {/* CALENDAR VIEW */}
      {view === 'calendar' && (
        <Surface className="p-4">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold capitalize text-zinc-900 dark:text-zinc-100">
              {calendarMonth.toLocaleDateString('vi-VN', { month: 'long', year: 'numeric' })}
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1),
                  )
                }
                className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  const now = new Date()
                  setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1))
                }}
                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                Hôm nay
              </button>
              <button
                type="button"
                onClick={() =>
                  setCalendarMonth(
                    new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1),
                  )
                }
                className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto pb-1">
            <div className="min-w-[620px]">
              <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-medium text-zinc-500">
                {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
                  <div key={d} className="py-1.5">
                    {d}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
            {calendarDays.map((day) => {
              const key = toLocalDateKey(day)
              const inMonth = day.getMonth() === calendarMonth.getMonth()
              const isTodayCell = key === toLocalDateKey(new Date())

              const dayTasks = filteredTasks.filter((t) => {
                const parsed = parseDateSafe(t.deadline)
                return parsed ? toLocalDateKey(parsed) === key : false
              })
              const dayExams = snapshot.exams.filter((e) => {
                const parsed = parseDateSafe(e.dateTime)
                return parsed ? toLocalDateKey(parsed) === key : false
              })

              return (
                <div
                  key={key}
                  className={`min-h-[92px] rounded-lg border p-1.5 text-left ${
                    isTodayCell
                      ? 'border-zinc-900 bg-zinc-50 dark:border-zinc-300 dark:bg-zinc-900/70'
                      : 'border-zinc-200/80 dark:border-zinc-800/80'
                  } ${!inMonth ? 'opacity-40' : ''}`}
                >
                  <div className="font-mono-num mb-1 text-[11px] font-medium text-zinc-500">
                    {day.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayExams.map((ex) => (
                      <div
                        key={ex.id}
                        className="truncate rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300"
                        title={`Lịch thi: ${ex.title}`}
                      >
                        Thi: {ex.title}
                      </div>
                    ))}
                    {dayTasks.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => openEditModal(t)}
                        className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] ${
                          t.status === 'done'
                            ? 'bg-emerald-500/10 text-emerald-600 line-through dark:text-emerald-400'
                            : 'bg-zinc-200/80 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200'
                        }`}
                      >
                        {t.title}
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
              </div>
            </div>
          </div>
        </Surface>
      )}

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h3 className="text-sm font-semibold">
                {editingTaskId ? 'Chỉnh sửa Task' : 'Tạo Task mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500">Tiêu đề *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Luyện IELTS Writing Task 2"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500">Mô tả / Ghi chú</label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Danh mục</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as TaskCategory)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Độ ưu tiên</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as TaskPriority)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {PRIORITIES.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Trạng thái</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TaskStatus)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="todo">Cần làm</option>
                    <option value="in_progress">Đang làm</option>
                    <option value="done">Hoàn thành</option>
                  </select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Deadline</label>
                  <input
                    type="datetime-local"
                    value={deadline}
                    onChange={(e) => setDeadline(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Lặp lại</label>
                  <select
                    value={recurrence}
                    onChange={(e) => setRecurrence(e.target.value as RecurrenceRule)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="none">Không lặp</option>
                    <option value="daily">Hằng ngày</option>
                    <option value="weekly">Hằng tuần</option>
                    <option value="monthly">Hằng tháng</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Ước lượng (phút)</label>
                  <input
                    type="number"
                    min={1}
                    value={estimatedMinutes}
                    onChange={(e) => setEstimatedMinutes(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              </div>

              {snapshot.courses.length > 0 && (
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">
                    Liên kết môn học (tùy chọn)
                  </label>
                  <select
                    value={courseId}
                    onChange={(e) => setCourseId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    <option value="">— Không gắn môn —</option>
                    {snapshot.courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code} · {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Subtasks */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-500">Subtasks</label>
                <div className="mb-2 flex gap-2">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        addDraftSubtask()
                      }
                    }}
                    placeholder="Thêm bước con..."
                    className="flex-1 rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={addDraftSubtask}
                    className="rounded-lg border border-zinc-300 px-2.5 py-1.5 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
                  >
                    Thêm
                  </button>
                </div>
                {subtasks.length > 0 && (
                  <div className="space-y-1">
                    {subtasks.map((s) => (
                      <div
                        key={s.id}
                        className="flex items-center justify-between rounded border border-zinc-200 px-2.5 py-1 text-xs dark:border-zinc-800"
                      >
                        <span>{s.title}</span>
                        <button
                          type="button"
                          onClick={() => setSubtasks((prev) => prev.filter((x) => x.id !== s.id))}
                          className="text-zinc-400 hover:text-red-500"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Resource Linker */}
              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-500">
                  Tài nguyên liên kết (Google Docs, Notion, GitHub...)
                </label>
                <LinkedResourcePills
                  resourceIds={resourceIds}
                  onEditLinks={() =>
                    openResourceLinker({
                      title: title || 'Task mới',
                      linkedIds: resourceIds,
                      defaultCategory: category,
                      onSave: (ids) => setResourceIds(ids),
                    })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-zinc-200 px-3.5 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
                >
                  {editingTaskId ? 'Cập nhật' : 'Lưu Task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

