import React, { useState } from 'react'
import {
  CalendarClock,
  Check,
  Edit3,
  FileSpreadsheet,
  GraduationCap,
  NotebookPen,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import {
  EmptyState,
  LinkedResourcePills,
  LiveCountdown,
  PageHeader,
  Surface,
  TagBadge,
} from '../components/ui/Primitives'
import { CourseNoteModal } from '../components/university/CourseNoteModal'
import { useOS } from '../context/OSContext'
import { formatShortDateTime, toLocalDateTimeInput } from '../utils/date'

export function UniversityHub() {
  const {
    snapshot,
    addCourse,
    updateCourse,
    deleteCourse,
    addExam,
    updateExam,
    deleteExam,
    addAssignment,
    updateAssignment,
    deleteAssignment,
    openResourceLinker,
  } = useOS()

  const [tab, setTab] = useState<'exams' | 'courses' | 'assignments'>('exams')
  const [activeNoteCourseId, setActiveNoteCourseId] = useState<string | null>(null)

  // Course Form
  const [cCode, setCCode] = useState('')
  const [cName, setCName] = useState('')
  const [cCredits, setCCredits] = useState('3')
  const [cInstructor, setCInstructor] = useState('')
  const [cTarget, setCTarget] = useState('A')

  // Exam Form
  const [eCourseId, setECourseId] = useState('')
  const [eTitle, setETitle] = useState('')
  const [eDateTime, setEDateTime] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 7 * 86400 * 1000)),
  )
  const [eRoom, setERoom] = useState('')
  const [eFormat, setEFormat] = useState('Tự luận')
  const [editingExamId, setEditingExamId] = useState<string | null>(null)

  // Assignment Form
  const [aCourseId, setACourseId] = useState('')
  const [aTitle, setATitle] = useState('')
  const [aDeadline, setADeadline] = useState(() =>
    toLocalDateTimeInput(new Date(Date.now() + 3 * 86400 * 1000)),
  )
  const [aWeight, setAWeight] = useState('20')

  const handleAddCourse = (e: React.FormEvent) => {
    e.preventDefault()
    if (!cCode.trim() || !cName.trim()) return
    addCourse({
      code: cCode.trim().toUpperCase(),
      name: cName.trim(),
      credits: Number(cCredits) || 3,
      semester: snapshot.settings.activeSemester,
      instructor: cInstructor.trim(),
      targetGrade: cTarget.trim() || 'A',
      notes: '',
      resourceIds: [],
    })
    setCCode('')
    setCName('')
    setCInstructor('')
  }

  const handleAddExam = (e: React.FormEvent) => {
    e.preventDefault()
    if (!eTitle.trim() || !eDateTime) return
    const payload = {
      courseId: eCourseId || snapshot.courses[0]?.id || '',
      title: eTitle.trim(),
      dateTime: eDateTime,
      room: eRoom.trim(),
      format: eFormat.trim(),
      notes: '',
      resourceIds: [],
    }
    if (editingExamId) {
      updateExam(editingExamId, {
        courseId: payload.courseId,
        title: payload.title,
        dateTime: payload.dateTime,
        room: payload.room,
        format: payload.format,
      })
      setEditingExamId(null)
    } else {
      addExam(payload)
    }
    setETitle('')
    setERoom('')
  }

  const startEditExam = (exam: (typeof snapshot.exams)[number]) => {
    setEditingExamId(exam.id)
    setECourseId(exam.courseId)
    setETitle(exam.title)
    setEDateTime(exam.dateTime)
    setERoom(exam.room)
    setEFormat(exam.format)
  }

  const cancelEditExam = () => {
    setEditingExamId(null)
    setETitle('')
    setERoom('')
    setEFormat('Tự luận')
  }

  const handleAddAssignment = (e: React.FormEvent) => {
    e.preventDefault()
    if (!aTitle.trim() || !aDeadline) return
    addAssignment({
      courseId: aCourseId || snapshot.courses[0]?.id || '',
      title: aTitle.trim(),
      deadline: aDeadline,
      weightPercent: aWeight ? Number(aWeight) : undefined,
      status: 'todo',
      notes: '',
      resourceIds: [],
    })
    setATitle('')
  }

  const sortedExams = [...snapshot.exams].sort((a, b) => a.dateTime.localeCompare(b.dateTime))
  const sortedAssignments = [...snapshot.assignments].sort((a, b) =>
    a.deadline.localeCompare(b.deadline),
  )
  const activeNoteCourse =
    snapshot.courses.find((c) => c.id === activeNoteCourseId) ?? null

  return (
    <div className="space-y-6">
      <PageHeader
        title="University Hub"
        subtitle={`Quản lý môn học, lịch thi đếm ngược thời gian thực, bài tập/đồ án và tài liệu ôn thi (${snapshot.settings.activeSemester}).`}
        actions={
          <div className="flex flex-wrap rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(
              [
                { id: 'exams', label: `Lịch thi (${snapshot.exams.length})` },
                { id: 'courses', label: `Môn học (${snapshot.courses.length})` },
                { id: 'assignments', label: `Bài tập & Đồ án (${snapshot.assignments.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  tab === t.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        }
      />

      {/* EXAMS TAB */}
      {tab === 'exams' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Surface className="h-fit p-5 lg:col-span-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold">
                {editingExamId ? 'Chỉnh sửa lịch thi' : 'Thêm lịch thi mới'}
              </h2>
              {editingExamId && (
                <button
                  type="button"
                  onClick={cancelEditExam}
                  className="rounded p-1 text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <form onSubmit={handleAddExam} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Môn học</label>
                <select
                  value={eCourseId}
                  onChange={(e) => setECourseId(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="">— Chọn môn (nếu đã tạo) —</option>
                  {snapshot.courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.code} · {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Tên kỳ thi *</label>
                <input
                  type="text"
                  required
                  value={eTitle}
                  onChange={(e) => setETitle(e.target.value)}
                  placeholder="Ví dụ: Thi cuối kỳ Deep Learning"
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Ngày & Giờ thi *</label>
                <input
                  type="datetime-local"
                  required
                  value={eDateTime}
                  onChange={(e) => setEDateTime(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={eRoom}
                  onChange={(e) => setERoom(e.target.value)}
                  placeholder="Phòng thi"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="text"
                  value={eFormat}
                  onChange={(e) => setEFormat(e.target.value)}
                  placeholder="Hình thức"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
              >
                <Plus className="h-3.5 w-3.5" />
                {editingExamId ? 'Cập nhật lịch thi' : 'Thêm lịch thi'}
              </button>
            </form>
          </Surface>

          <div className="space-y-3 lg:col-span-8">
            {sortedExams.length === 0 ? (
              <EmptyState
                icon={<CalendarClock className="h-5 w-5" />}
                title="Chưa có lịch thi nào"
                description="Thêm lịch thi ở form bên trái để theo dõi đếm ngược từng giây và gắn tài liệu ôn thi."
              />
            ) : (
              sortedExams.map((exam) => {
                const course = snapshot.courses.find((c) => c.id === exam.courseId)
                return (
                  <Surface key={exam.id} className="p-4">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {course && <TagBadge tone="indigo">{course.code}</TagBadge>}
                          <h3 className="text-sm font-semibold">{exam.title}</h3>
                        </div>
                        <p className="mt-1 text-xs text-zinc-500">
                          {formatShortDateTime(exam.dateTime)} · {exam.room || 'Chưa rõ phòng'} ·{' '}
                          {exam.format}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <LiveCountdown targetDateTime={exam.dateTime} />
                        <button
                          type="button"
                          onClick={() => startEditExam(exam)}
                          title="Chỉnh sửa lịch thi"
                          className="rounded p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteExam(exam.id)}
                          title="Xóa lịch thi"
                          className="rounded p-1.5 text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                      <LinkedResourcePills
                        resourceIds={exam.resourceIds}
                        onEditLinks={() =>
                          openResourceLinker({
                            title: `Tài liệu ôn thi: ${exam.title}`,
                            linkedIds: exam.resourceIds,
                            defaultCategory: 'University',
                            onSave: (ids) => updateExam(exam.id, { resourceIds: ids }),
                          })
                        }
                      />
                      {course && (
                        <button
                          type="button"
                          onClick={() => setActiveNoteCourseId(course.id)}
                          title={`Mở ghi chú môn ${course.code}`}
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                            (course.noteEntries?.length ?? 0) > 0
                              ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                              : 'border-zinc-200 text-zinc-600 hover:border-emerald-500/35 hover:text-emerald-600 dark:border-zinc-700 dark:text-zinc-300 dark:hover:text-emerald-300'
                          }`}
                        >
                          <NotebookPen className="h-3.5 w-3.5" />
                          <span>
                            Note môn
                            {(course.noteEntries?.length ?? 0) > 0
                              ? ` (${course.noteEntries!.length})`
                              : ''}
                          </span>
                        </button>
                      )}
                    </div>
                  </Surface>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* COURSES TAB */}
      {tab === 'courses' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Surface className="h-fit p-5 lg:col-span-4">
            <h2 className="mb-3 text-sm font-semibold">Thêm môn học</h2>
            <form onSubmit={handleAddCourse} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={cCode}
                  onChange={(e) => setCCode(e.target.value)}
                  placeholder="Mã môn (CS401)"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  min={1}
                  value={cCredits}
                  onChange={(e) => setCCredits(e.target.value)}
                  placeholder="Tín chỉ"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <input
                type="text"
                required
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="Tên môn học *"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={cInstructor}
                  onChange={(e) => setCInstructor(e.target.value)}
                  placeholder="Giảng viên"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="text"
                  value={cTarget}
                  onChange={(e) => setCTarget(e.target.value)}
                  placeholder="Mục tiêu (A)"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" /> Lưu môn học
              </button>
            </form>
          </Surface>

          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-8">
            {snapshot.courses.length === 0 ? (
              <div className="sm:col-span-2">
                <EmptyState
                  icon={<GraduationCap className="h-5 w-5" />}
                  title="Chưa có môn học nào"
                  description="Tạo danh sách môn học kỳ này để liên kết slide bài giảng, bài tập và lịch thi."
                />
              </div>
            ) : (
              snapshot.courses.map((course) => {
                const notes = course.noteEntries ?? []
                const previewNote =
                  notes.find((n) => n.pinned) ??
                  [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0]
                return (
                  <Surface key={course.id} className="flex flex-col justify-between p-4">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <TagBadge tone="indigo">{course.code}</TagBadge>
                            <span className="font-mono-num text-xs text-zinc-500">
                              {course.credits} TC · Target {course.targetGrade}
                            </span>
                          </div>
                          <h3 className="mt-1.5 text-sm font-semibold">{course.name}</h3>
                          {course.instructor && (
                            <p className="mt-0.5 text-xs text-zinc-500">GV: {course.instructor}</p>
                          )}
                        </div>
                        <div className="flex shrink-0 items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setActiveNoteCourseId(course.id)}
                            title={`Ghi chú môn ${course.code}`}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition ${
                              notes.length > 0
                                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                                : 'border-zinc-200 text-zinc-500 hover:border-emerald-500/35 hover:text-emerald-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-emerald-300'
                            }`}
                          >
                            <NotebookPen className="h-3.5 w-3.5" />
                            <span>Note</span>
                            {notes.length > 0 && (
                              <span className="font-mono-num text-[11px]">({notes.length})</span>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCourse(course.id)}
                            title="Xóa môn học"
                            className="rounded p-1 text-zinc-400 hover:text-red-500"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setActiveNoteCourseId(course.id)}
                        className="mt-3 flex w-full items-start gap-2 rounded-xl border border-dashed border-emerald-500/25 bg-emerald-500/5 px-3 py-2 text-left transition hover:border-emerald-500/45 hover:bg-emerald-500/10"
                      >
                        <NotebookPen className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                        <div className="min-w-0 flex-1">
                          {previewNote ? (
                            <>
                              <div className="flex items-center justify-between gap-2">
                                <span className="truncate text-xs font-medium text-zinc-800 dark:text-emerald-100">
                                  {previewNote.title || 'Ghi chú môn học'}
                                </span>
                                {(previewNote.images?.length ?? 0) > 0 && (
                                  <span className="font-mono-num shrink-0 text-[10px] text-emerald-600 dark:text-emerald-300">
                                    {previewNote.images!.length} ảnh
                                  </span>
                                )}
                              </div>
                              <p className="line-clamp-1 text-[11px] text-zinc-500 dark:text-emerald-200/60">
                                {previewNote.content.trim() ||
                                  ((previewNote.images?.length ?? 0) > 0
                                    ? 'Đã đính kèm ảnh — bấm để xem'
                                    : 'Chưa có nội dung — bấm để viết')}
                              </p>
                            </>
                          ) : (
                            <span className="text-[11px] text-zinc-500 dark:text-emerald-200/60">
                              Chưa có ghi chú — bấm Note để ghi chú môn này
                            </span>
                          )}
                        </div>
                        {previewNote?.images?.[0] && (
                          <img
                            src={previewNote.images[0].dataUrl}
                            alt="Ảnh xem trước"
                            className="h-9 w-9 shrink-0 rounded-lg border border-emerald-500/25 object-cover"
                          />
                        )}
                      </button>
                    </div>

                    <div className="mt-3 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                      <LinkedResourcePills
                        resourceIds={course.resourceIds}
                        onEditLinks={() =>
                          openResourceLinker({
                            title: `Tài liệu môn ${course.code}`,
                            linkedIds: course.resourceIds,
                            defaultCategory: 'University',
                            onSave: (ids) => updateCourse(course.id, { resourceIds: ids }),
                          })
                        }
                      />
                    </div>
                  </Surface>
                )
              })
            )}
          </div>
        </div>
      )}

      {/* ASSIGNMENTS TAB */}
      {tab === 'assignments' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Surface className="h-fit p-5 lg:col-span-4">
            <h2 className="mb-3 text-sm font-semibold">Thêm bài tập / Đồ án</h2>
            <form onSubmit={handleAddAssignment} className="space-y-3">
              <select
                value={aCourseId}
                onChange={(e) => setACourseId(e.target.value)}
                className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="">— Chọn môn học —</option>
                {snapshot.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.code} · {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={aTitle}
                onChange={(e) => setATitle(e.target.value)}
                placeholder="Tên bài tập / Đồ án *"
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="datetime-local"
                  required
                  value={aDeadline}
                  onChange={(e) => setADeadline(e.target.value)}
                  className="rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={aWeight}
                  onChange={(e) => setAWeight(e.target.value)}
                  placeholder="Trọng số %"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
              >
                <Plus className="h-3.5 w-3.5" /> Lưu bài tập
              </button>
            </form>
          </Surface>

          <div className="space-y-2.5 lg:col-span-8">
            {sortedAssignments.length === 0 ? (
              <EmptyState
                icon={<FileSpreadsheet className="h-5 w-5" />}
                title="Chưa có bài tập hoặc đồ án nào"
                description="Thêm deadline bài tập lớn để Daniel Assistant theo dõi tiến độ trước kỳ thi."
              />
            ) : (
              sortedAssignments.map((asn) => {
                const course = snapshot.courses.find((c) => c.id === asn.courseId)
                const done = asn.status === 'done'
                return (
                  <Surface key={asn.id} className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            updateAssignment(asn.id, { status: done ? 'todo' : 'done' })
                          }
                          className={`mt-0.5 flex h-5 w-5 items-center justify-center rounded border ${
                            done
                              ? 'border-emerald-500 bg-emerald-500 text-white'
                              : 'border-zinc-300 dark:border-zinc-700'
                          }`}
                        >
                          {done && <Check className="h-3.5 w-3.5" />}
                        </button>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {course && <TagBadge>{course.code}</TagBadge>}
                            <span
                              className={`text-sm font-semibold ${
                                done ? 'text-zinc-400 line-through' : ''
                              }`}
                            >
                              {asn.title}
                            </span>
                            {asn.weightPercent !== undefined && (
                              <span className="font-mono-num text-xs text-zinc-500">
                                {asn.weightPercent}% điểm
                              </span>
                            )}
                          </div>
                          <p className="font-mono-num mt-1 text-xs text-zinc-500">
                            Deadline: {formatShortDateTime(asn.deadline)}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        {course && (
                          <button
                            type="button"
                            onClick={() => setActiveNoteCourseId(course.id)}
                            title={`Mở ghi chú môn ${course.code}`}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition ${
                              (course.noteEntries?.length ?? 0) > 0
                                ? 'border-emerald-500/35 bg-emerald-500/15 text-emerald-700 hover:bg-emerald-500/25 dark:text-emerald-300'
                                : 'border-zinc-200 text-zinc-500 hover:border-emerald-500/30 hover:text-emerald-600 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-emerald-300'
                            }`}
                          >
                            <NotebookPen className="h-3.5 w-3.5" />
                            <span>Note</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => deleteAssignment(asn.id)}
                          className="rounded p-1 text-zinc-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    <div className="mt-3 pl-7">
                      <LinkedResourcePills
                        resourceIds={asn.resourceIds}
                        onEditLinks={() =>
                          openResourceLinker({
                            title: `Tài liệu: ${asn.title}`,
                            linkedIds: asn.resourceIds,
                            defaultCategory: 'University',
                            onSave: (ids) => updateAssignment(asn.id, { resourceIds: ids }),
                          })
                        }
                      />
                    </div>
                  </Surface>
                )
              })
            )}
          </div>
        </div>
      )}
      <CourseNoteModal
        course={activeNoteCourse}
        onClose={() => setActiveNoteCourseId(null)}
        onSaveNotes={(courseId, entries) => updateCourse(courseId, { noteEntries: entries })}
      />
    </div>
  )
}
