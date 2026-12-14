import React, { useEffect, useMemo, useState } from 'react'
import {
  Check,
  ClipboardPaste,
  FileText,
  Image as ImageIcon,
  PenLine,
  Pin,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
} from 'lucide-react'
import type { CourseItem, CourseNoteImage, CourseNoteItem } from '../../types/os'
import { createId } from '../../utils/date'
import { compressImageToDataUrl } from '../../utils/pomodoroThemes'
import { TagBadge } from '../ui/Primitives'

interface CourseNoteModalProps {
  course: CourseItem | null
  onClose: () => void
  onSaveNotes: (courseId: string, entries: CourseNoteItem[]) => void
}

const NOTE_TEMPLATES = [
  {
    label: 'Trọng tâm ôn thi',
    title: 'Trọng tâm ôn thi cuối kỳ',
    content: '• Các chương/chủ đề chắc chắn ra:\n- \n\n• Dạng bài tập cần làm lại:\n- \n\n• Lưu ý khi làm bài:\n- ',
  },
  {
    label: 'Công thức / Code',
    title: 'Tổng hợp công thức & ý chính',
    content: '1. Khái niệm cốt lõi:\n\n2. Công thức / Cú pháp cần nhớ:\n\n3. Ví dụ nhanh:\n',
  },
  {
    label: 'Buổi học hôm nay',
    title: `Ghi chú buổi học (${new Date().toLocaleDateString('vi-VN')})`,
    content: '• Nội dung chính giảng viên nhấn mạnh:\n- \n\n• Câu hỏi / Phần chưa rõ cần xem lại:\n- ',
  },
]

export function CourseNoteModal({ course, onClose, onSaveNotes }: CourseNoteModalProps) {
  const [selectedNoteId, setSelectedNoteId] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [pasteHint, setPasteHint] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [lightboxImage, setLightboxImage] = useState<CourseNoteImage | null>(null)

  useEffect(() => {
    if (!course) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxImage) {
          setLightboxImage(null)
        } else {
          onClose()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [course, onClose, lightboxImage])

  const entries = useMemo(() => {
    if (!course) return []
    const raw = course.noteEntries ?? []
    return [...raw].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1
      return b.updatedAt.localeCompare(a.updatedAt)
    })
  }, [course])

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return entries
    return entries.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q),
    )
  }, [entries, query])

  if (!course) return null

  const activeNote =
    entries.find((n) => n.id === selectedNoteId) ?? filteredEntries[0] ?? entries[0] ?? null

  const handleCreateNote = (
    template?: (typeof NOTE_TEMPLATES)[number],
    initialImages: CourseNoteImage[] = [],
  ) => {
    const next: CourseNoteItem = {
      id: createId('cnote'),
      title:
        template?.title ??
        (initialImages.length > 0
          ? `Ghi chú ảnh #${entries.length + 1}`
          : `Ghi chú #${entries.length + 1}`),
      content: template?.content ?? '',
      pinned: false,
      updatedAt: new Date().toISOString(),
      images: initialImages,
    }
    const updated = [next, ...(course.noteEntries ?? [])]
    onSaveNotes(course.id, updated)
    setSelectedNoteId(next.id)
    setQuery('')
  }

  const handleUpdateActive = (patch: Partial<Omit<CourseNoteItem, 'id'>>) => {
    if (!activeNote) return
    const updated = (course.noteEntries ?? []).map((n) =>
      n.id === activeNote.id
        ? { ...n, ...patch, updatedAt: new Date().toISOString() }
        : n,
    )
    onSaveNotes(course.id, updated)
  }

  const handleDeleteNote = (noteId: string) => {
    const updated = (course.noteEntries ?? []).filter((n) => n.id !== noteId)
    onSaveNotes(course.id, updated)
    if (selectedNoteId === noteId) {
      setSelectedNoteId(updated[0]?.id ?? null)
    }
  }

  const appendImageFiles = async (files: File[]) => {
    const imageFiles = files.filter((f) => f.type.startsWith('image/'))
    if (imageFiles.length === 0) return

    const compressed: CourseNoteImage[] = []
    for (const file of imageFiles) {
      try {
        const dataUrl = await compressImageToDataUrl(file, 1100, 0.76)
        compressed.push({
          id: createId('cimg'),
          dataUrl,
          addedAt: new Date().toISOString(),
        })
      } catch {
        // Ignore invalid image file
      }
    }
    if (compressed.length === 0) return

    if (!activeNote) {
      handleCreateNote(undefined, compressed)
    } else {
      const nextImages = [...(activeNote.images ?? []), ...compressed]
      handleUpdateActive({ images: nextImages })
    }

    setPasteHint(`Đã thêm ${compressed.length} ảnh vào ghi chú!`)
    window.setTimeout(() => setPasteHint(''), 2500)
  }

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = Array.from(e.clipboardData?.items ?? [])
    const imgFiles: File[] = []
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const f = item.getAsFile()
        if (f) imgFiles.push(f)
      }
    }
    if (imgFiles.length > 0) {
      e.preventDefault()
      void appendImageFiles(imgFiles)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer?.files ?? [])
    if (files.length > 0) {
      void appendImageFiles(files)
    }
  }

  const handleRemoveImage = (imageId: string) => {
    if (!activeNote) return
    const nextImages = (activeNote.images ?? []).filter((img) => img.id !== imageId)
    handleUpdateActive({ images: nextImages })
    if (lightboxImage?.id === imageId) {
      setLightboxImage(null)
    }
  }

  const activeImages = activeNote?.images ?? []

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-3 backdrop-blur-xs sm:p-5"
      onPaste={handlePaste}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-emerald-500/25 bg-white shadow-2xl dark:bg-[#08110c]">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-3 border-b border-emerald-950/10 px-4 py-3.5 dark:border-emerald-500/15 sm:px-5">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
                <PenLine className="h-3.5 w-3.5" />
              </span>
              <TagBadge tone="indigo">{course.code}</TagBadge>
              <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                {course.name}
              </h3>
            </div>
            <p className="mt-1 truncate text-[11px] text-zinc-500 dark:text-emerald-200/60">
              {entries.length} ghi chú môn học
              {course.instructor ? ` · GV: ${course.instructor}` : ''}
              {course.notes ? ` · ${course.notes}` : ''}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <span className="hidden items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300 sm:inline-flex">
              <Check className="h-3 w-3" /> Tự động lưu
            </span>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-100"
              aria-label="Đóng popup ghi chú"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden md:grid md:grid-cols-12">
          {/* Left / Top Note List */}
          <div className="flex flex-col gap-2.5 border-b border-emerald-950/10 bg-zinc-50/70 p-3 dark:border-emerald-500/15 dark:bg-black/25 md:col-span-4 md:overflow-y-auto md:border-r md:border-b-0">
            <div className="flex items-center gap-2">
              <div className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 dark:border-emerald-500/20 dark:bg-black/40">
                <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm ghi chú..."
                  className="w-full min-w-0 bg-transparent text-xs focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => handleCreateNote()}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-emerald-500 px-2.5 py-1.5 text-xs font-semibold text-emerald-950 transition hover:bg-emerald-400"
              >
                <Plus className="h-3.5 w-3.5" />
                Mới
              </button>
            </div>

            {filteredEntries.length === 0 ? (
              <div className="py-4 text-center text-xs text-zinc-500 dark:text-emerald-200/50">
                {entries.length === 0
                  ? 'Chưa có ghi chú nào cho môn này.'
                  : 'Không tìm thấy ghi chú khớp từ khóa.'}
              </div>
            ) : (
              <div className="flex gap-1.5 overflow-x-auto pb-1 md:flex-col md:overflow-x-visible md:pb-0">
                {filteredEntries.map((note) => {
                  const isActive = activeNote?.id === note.id
                  const imgCount = note.images?.length ?? 0
                  return (
                    <button
                      key={note.id}
                      type="button"
                      onClick={() => setSelectedNoteId(note.id)}
                      className={`group flex min-w-[160px] shrink-0 flex-col rounded-xl border p-2.5 text-left transition md:min-w-0 ${
                        isActive
                          ? 'border-emerald-500/45 bg-emerald-500/15 text-zinc-900 dark:text-emerald-50'
                          : 'border-zinc-200/80 bg-white/80 text-zinc-700 hover:border-emerald-500/30 dark:border-emerald-500/15 dark:bg-black/35 dark:text-emerald-100/75'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5">
                        <span className="truncate text-xs font-semibold">
                          {note.title || 'Không tiêu đề'}
                        </span>
                        <div className="flex shrink-0 items-center gap-1">
                          {imgCount > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] text-emerald-600 dark:text-emerald-300">
                              <ImageIcon className="h-2.5 w-2.5" />
                              {imgCount}
                            </span>
                          )}
                          {note.pinned && <Pin className="h-3 w-3 text-amber-500" />}
                        </div>
                      </div>
                      <p className="mt-1 line-clamp-1 text-[11px] text-zinc-500 dark:text-emerald-200/55">
                        {note.content.trim() || (imgCount > 0 ? `${imgCount} ảnh đính kèm` : 'Chưa có nội dung...')}
                      </p>
                      <span className="font-mono-num mt-1 text-[10px] text-zinc-400 dark:text-emerald-200/40">
                        {new Date(note.updatedAt).toLocaleDateString('vi-VN', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>

          {/* Right Editor Area */}
          <div
            className={`flex min-h-[300px] flex-1 flex-col overflow-y-auto p-4 transition md:col-span-8 ${
              isDragging ? 'bg-emerald-500/10 ring-2 ring-inset ring-emerald-500/50' : ''
            }`}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
          >
            {activeNote ? (
              <div className="flex flex-1 flex-col gap-3">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={activeNote.title}
                    onChange={(e) => handleUpdateActive({ title: e.target.value })}
                    placeholder="Tiêu đề ghi chú (VD: Chương 3 - Biến đổi ảnh)..."
                    className="min-w-0 flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm font-semibold text-zinc-900 outline-none focus:border-emerald-500 dark:border-emerald-500/20 dark:bg-black/40 dark:text-emerald-50"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateActive({ pinned: !activeNote.pinned })}
                    title={activeNote.pinned ? 'Bỏ ghim' : 'Ghim ghi chú lên đầu'}
                    className={`rounded-xl border p-2 transition ${
                      activeNote.pinned
                        ? 'border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300'
                        : 'border-zinc-200 text-zinc-400 hover:text-zinc-700 dark:border-emerald-500/20 dark:hover:text-emerald-200'
                    }`}
                  >
                    <Pin className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteNote(activeNote.id)}
                    title="Xóa ghi chú này"
                    className="rounded-xl border border-zinc-200 p-2 text-zinc-400 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-500 dark:border-emerald-500/20"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {/* Quick template insert chips when content is empty */}
                {!activeNote.content.trim() && activeImages.length === 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500 dark:text-emerald-200/55">
                      <Sparkles className="h-3 w-3 text-emerald-500" /> Mẫu nhanh:
                    </span>
                    {NOTE_TEMPLATES.map((tpl) => (
                      <button
                        key={tpl.label}
                        type="button"
                        onClick={() =>
                          handleUpdateActive({
                            title: activeNote.title.startsWith('Ghi chú')
                              ? tpl.title
                              : activeNote.title,
                            content: tpl.content,
                          })
                        }
                        className="rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                      >
                        + {tpl.label}
                      </button>
                    ))}
                  </div>
                )}

                <textarea
                  value={activeNote.content}
                  onChange={(e) => handleUpdateActive({ content: e.target.value })}
                  placeholder="Viết tóm tắt bài giảng, công thức... hoặc bấm Ctrl+V để dán thẳng ảnh chụp slide/bài tập vào đây!"
                  rows={7}
                  className="min-h-[150px] w-full flex-1 resize-y rounded-xl border border-zinc-200 bg-white p-3 text-xs leading-relaxed text-zinc-800 outline-none focus:border-emerald-500 dark:border-emerald-500/20 dark:bg-black/40 dark:text-emerald-100"
                />

                {/* Paste / Upload Image Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-dashed border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-[11px]">
                  <div className="flex items-center gap-1.5 text-zinc-600 dark:text-emerald-200/75">
                    <ClipboardPaste className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                    <span>
                      {pasteHint || 'Copy ảnh rồi bấm Ctrl+V (hoặc kéo thả ảnh vào đây)'}
                    </span>
                  </div>
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/15 px-2.5 py-1 font-medium text-emerald-700 transition hover:bg-emerald-500/25 dark:text-emerald-300">
                    <ImageIcon className="h-3.5 w-3.5" />
                    Chọn ảnh
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        const files = Array.from(e.target.files ?? [])
                        if (files.length > 0) void appendImageFiles(files)
                        e.target.value = ''
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Attached Images Grid */}
                {activeImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {activeImages.map((img) => (
                      <div
                        key={img.id}
                        className="group relative overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100 dark:border-emerald-500/20 dark:bg-black/50"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxImage(img)}
                          className="block h-28 w-full overflow-hidden"
                          title="Bấm để phóng to ảnh"
                        >
                          <img
                            src={img.dataUrl}
                            alt="Ảnh đính kèm ghi chú"
                            className="h-full w-full object-cover transition group-hover:scale-105"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => setLightboxImage(img)}
                          title="Phóng to"
                          className="absolute bottom-1.5 left-1.5 rounded-lg bg-black/65 p-1 text-white opacity-85 transition hover:bg-black"
                        >
                          <ZoomIn className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveImage(img.id)}
                          title="Xóa ảnh"
                          className="absolute top-1.5 right-1.5 rounded-lg bg-black/65 p-1 text-white opacity-85 transition hover:bg-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-500">
                  <FileText className="h-5 w-5" />
                </div>
                <h4 className="text-sm font-semibold text-zinc-900 dark:text-emerald-50">
                  Bắt đầu ghi chú cho môn {course.code}
                </h4>
                <p className="mt-1 max-w-sm text-xs text-zinc-500 dark:text-emerald-200/60">
                  Gõ ghi chú hoặc bấm <kbd className="rounded border px-1 py-0.5 font-mono text-[10px]">Ctrl+V</kbd> để dán thẳng ảnh slide/công thức vào môn này.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCreateNote()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-emerald-950 hover:bg-emerald-400"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Tạo ghi chú trống
                  </button>
                  {NOTE_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl.label}
                      type="button"
                      onClick={() => handleCreateNote(tpl)}
                      className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-medium text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                    >
                      + {tpl.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-emerald-950/10 px-4 py-2.5 text-xs dark:border-emerald-500/15 sm:px-5">
          <span className="text-[11px] text-zinc-500 dark:text-emerald-200/55">
            Hỗ trợ dán ảnh <kbd className="rounded border px-1 py-0.5 font-mono text-[10px]">Ctrl+V</kbd> · Nhấn{' '}
            <kbd className="rounded border px-1 py-0.5 font-mono text-[10px]">Esc</kbd> để đóng
          </span>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-zinc-900 px-4 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400"
          >
            Xong
          </button>
        </div>
      </div>

      {/* Image Lightbox Zoom Overlay */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-60 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxImage(null)}
            className="absolute top-4 right-4 rounded-full bg-white/15 p-2 text-white hover:bg-white/25"
            aria-label="Đóng ảnh phóng to"
          >
            <X className="h-5 w-5" />
          </button>
          <img
            src={lightboxImage.dataUrl}
            alt="Xem ảnh ghi chú"
            onClick={(e) => e.stopPropagation()}
            className="max-h-[90vh] max-w-[94vw] rounded-xl border border-white/15 object-contain shadow-2xl"
          />
        </div>
      )}
    </div>
  )
}
