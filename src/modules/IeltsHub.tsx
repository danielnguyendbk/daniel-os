import React, { useMemo, useState } from 'react'
import {
  BookMarked,
  Copy,
  ExternalLink,
  Link2,
  Plus,
  Trash2,
} from 'lucide-react'
import {
  EmptyState,
  PageHeader,
  Surface,
  TagBadge,
} from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { IELTS_SKILL_META } from '../repositories/defaults'
import type { IELTSSkill } from '../types/os'
import { toLocalDateKey } from '../utils/date'
import { ResourceIcon } from '../utils/icons'

const SKILLS: IELTSSkill[] = [
  'writing_task_1',
  'writing_task_2',
  'reading',
  'listening',
  'speaking',
]

export function IeltsHub() {
  const {
    snapshot,
    updateIeltsGoal,
    addIeltsLog,
    deleteIeltsLog,
    addIeltsTemplate,
    deleteIeltsTemplate,
    openResourceLinker,
  } = useOS()

  const [activeSkill, setActiveSkill] = useState<'all' | IELTSSkill>('all')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  // Practice Log form
  const [logSkill, setLogSkill] = useState<IELTSSkill>('writing_task_2')
  const [logDate, setLogDate] = useState(() => toLocalDateKey())
  const [logTopic, setLogTopic] = useState('')
  const [logMinutes, setLogMinutes] = useState('45')
  const [logBand, setLogBand] = useState('')
  const [logNotes, setLogNotes] = useState('')
  const [logResourceId, setLogResourceId] = useState<string | undefined>(undefined)

  // Template form
  const [tplSkill, setTplSkill] = useState<IELTSSkill>('writing_task_2')
  const [tplTitle, setTplTitle] = useState('')
  const [tplContent, setTplContent] = useState('')
  const [tplResourceId, setTplResourceId] = useState<string | undefined>(undefined)

  const filteredLogs = useMemo(() => {
    if (activeSkill === 'all') return snapshot.ieltsLogs
    return snapshot.ieltsLogs.filter((l) => l.skill === activeSkill)
  }, [snapshot.ieltsLogs, activeSkill])

  const filteredTemplates = useMemo(() => {
    if (activeSkill === 'all') return snapshot.ieltsTemplates
    return snapshot.ieltsTemplates.filter((t) => t.skill === activeSkill)
  }, [snapshot.ieltsTemplates, activeSkill])

  const ieltsResources = useMemo(() => {
    return snapshot.resources.filter(
      (r) =>
        r.category.toLowerCase().includes('ielts') ||
        r.tags.some((t) => t.toLowerCase().includes('ielts')),
    )
  }, [snapshot.resources])

  const overallBand = useMemo(() => {
    const scored = snapshot.ieltsGoals.filter((g) => g.currentBand !== null)
    if (scored.length === 0) return null
    const avg = scored.reduce((s, g) => s + (g.currentBand ?? 0), 0) / scored.length
    return (Math.round(avg * 2) / 2).toFixed(1)
  }, [snapshot.ieltsGoals])

  const handleAddLog = (e: React.FormEvent) => {
    e.preventDefault()
    if (!logTopic.trim()) return
    addIeltsLog({
      date: logDate,
      skill: logSkill,
      topic: logTopic.trim(),
      durationMinutes: Number(logMinutes) || 30,
      bandScore: logBand ? Number(logBand) : undefined,
      notes: logNotes.trim(),
      resourceId: logResourceId,
    })
    setLogTopic('')
    setLogBand('')
    setLogNotes('')
    setLogResourceId(undefined)
  }

  const handleAddTemplate = (e: React.FormEvent) => {
    e.preventDefault()
    if (!tplTitle.trim() || !tplContent.trim()) return
    addIeltsTemplate({
      skill: tplSkill,
      title: tplTitle.trim(),
      content: tplContent.trim(),
      tags: [],
      resourceId: tplResourceId,
    })
    setTplTitle('')
    setTplContent('')
    setTplResourceId(undefined)
  }

  const copyTemplate = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedId(id)
      setTimeout(() => setCopiedId(null), 1500)
    } catch {
      // Clipboard blocked in some contexts
    }
  }

  const renderResourceBadge = (resourceId?: string) => {
    if (!resourceId) return null
    const res = snapshot.resources.find((r) => r.id === resourceId)
    if (!res) return null
    return (
      <a
        href={res.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200"
      >
        <ResourceIcon icon={res.icon} className="h-3.5 w-3.5" />
        <span>{res.title}</span>
        <ExternalLink className="h-3 w-3 opacity-60" />
      </a>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="IELTS Hub"
        subtitle="Theo dõi band điểm 4 kỹ năng, nhật ký luyện tập, template và liên kết trực tiếp Google Docs / kho đề."
        actions={
          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 dark:border-zinc-800 dark:bg-zinc-900">
            <span className="text-xs text-zinc-500">Overall hiện tại:</span>
            <span className="font-mono-num text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {overallBand ?? 'Chưa có'}
            </span>
          </div>
        }
      />

      {/* Skill Filter Tabs */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveSkill('all')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
            activeSkill === 'all'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
          }`}
        >
          Tất cả kỹ năng
        </button>
        {SKILLS.map((sk) => (
          <button
            key={sk}
            type="button"
            onClick={() => {
              setActiveSkill(sk)
              setLogSkill(sk)
              setTplSkill(sk)
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
              activeSkill === sk
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
            }`}
          >
            {IELTS_SKILL_META[sk].label}
          </button>
        ))}
      </div>

      {/* Band Score Tracker */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {snapshot.ieltsGoals.map((goal) => (
          <Surface key={goal.skill} className="p-4">
            <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {IELTS_SKILL_META[goal.skill].label}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[10px] text-zinc-500">Hiện tại</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="9"
                  value={goal.currentBand ?? ''}
                  placeholder="—"
                  onChange={(e) =>
                    updateIeltsGoal(goal.skill, {
                      currentBand: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="font-mono-num mt-0.5 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="block text-[10px] text-zinc-500">Mục tiêu</label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  max="9"
                  value={goal.targetBand}
                  onChange={(e) =>
                    updateIeltsGoal(goal.skill, {
                      targetBand: Number(e.target.value) || 7.0,
                    })
                  }
                  className="font-mono-num mt-0.5 w-full rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
            </div>
          </Surface>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Practice Log Column */}
        <div className="space-y-5 lg:col-span-7">
          <Surface className="p-5">
            <h2 className="mb-3 text-sm font-semibold">Ghi nhật ký luyện tập</h2>
            <form onSubmit={handleAddLog} className="space-y-3">
              <div className="grid gap-2.5 sm:grid-cols-3">
                <select
                  value={logSkill}
                  onChange={(e) => setLogSkill(e.target.value as IELTSSkill)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {SKILLS.map((sk) => (
                    <option key={sk} value={sk}>
                      {IELTS_SKILL_META[sk].label}
                    </option>
                  ))}
                </select>
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    min="1"
                    value={logMinutes}
                    onChange={(e) => setLogMinutes(e.target.value)}
                    placeholder="Phút"
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  />
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="9"
                    value={logBand}
                    onChange={(e) => setLogBand(e.target.value)}
                    placeholder="Band"
                    className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  />
                </div>
              </div>

              <input
                type="text"
                required
                value={logTopic}
                onChange={(e) => setLogTopic(e.target.value)}
                placeholder="Đề bài / Chủ đề luyện (ví dụ: Cambridge 19 Test 2 — Task 2 Technology)..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
              <textarea
                rows={2}
                value={logNotes}
                onChange={(e) => setLogNotes(e.target.value)}
                placeholder="Nhận xét, lỗi sai cần khắc phục..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {renderResourceBadge(logResourceId)}
                  <button
                    type="button"
                    onClick={() =>
                      openResourceLinker({
                        title: 'Gắn Google Docs / Đề bài cho buổi luyện',
                        linkedIds: logResourceId ? [logResourceId] : [],
                        defaultCategory: 'IELTS',
                        onSave: (ids) => setLogResourceId(ids[0]),
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-lg border border-dashed border-zinc-300 px-2.5 py-1.5 text-xs text-zinc-600 hover:border-zinc-400 dark:border-zinc-700 dark:text-zinc-300"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    {logResourceId ? 'Đổi Google Docs / Tài liệu' : 'Gắn Google Docs / Tài liệu'}
                  </button>
                </div>

                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                >
                  <Plus className="h-3.5 w-3.5" /> Lưu buổi luyện
                </button>
              </div>
            </form>
          </Surface>

          <Surface className="p-5">
            <h2 className="mb-3 text-sm font-semibold">
              Nhật ký luyện tập ({filteredLogs.length})
            </h2>
            {filteredLogs.length === 0 ? (
              <EmptyState
                icon={<BookMarked className="h-5 w-5" />}
                title="Chưa có nhật ký luyện tập"
                description="Ghi lại các buổi luyện Writing, Reading, Listening, Speaking để Daniel đánh giá nhịp độ và band điểm."
              />
            ) : (
              <div className="space-y-2.5">
                {filteredLogs.map((log) => (
                  <div
                    key={log.id}
                    className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <TagBadge>{IELTS_SKILL_META[log.skill].label}</TagBadge>
                          <span className="font-mono-num text-xs text-zinc-500">{log.date}</span>
                          <span className="font-mono-num text-xs text-zinc-500">
                            {log.durationMinutes} phút
                          </span>
                          {log.bandScore !== undefined && (
                            <TagBadge tone="emerald">Band {log.bandScore}</TagBadge>
                          )}
                        </div>
                        <div className="mt-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                          {log.topic}
                        </div>
                        {log.notes && (
                          <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                            {log.notes}
                          </p>
                        )}
                        {log.resourceId && <div className="mt-2">{renderResourceBadge(log.resourceId)}</div>}
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteIeltsLog(log.id)}
                        className="rounded p-1 text-zinc-400 hover:bg-red-500/10 hover:text-red-500"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Surface>
        </div>

        {/* Templates & IELTS Resources */}
        <div className="space-y-5 lg:col-span-5">
          <Surface className="p-5">
            <h2 className="mb-3 text-sm font-semibold">Kho Template & Cấu trúc bài</h2>
            <form onSubmit={handleAddTemplate} className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={tplSkill}
                  onChange={(e) => setTplSkill(e.target.value as IELTSSkill)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {SKILLS.map((sk) => (
                    <option key={sk} value={sk}>
                      {IELTS_SKILL_META[sk].label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={tplTitle}
                  onChange={(e) => setTplTitle(e.target.value)}
                  placeholder="Tên template..."
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <textarea
                rows={3}
                required
                value={tplContent}
                onChange={(e) => setTplContent(e.target.value)}
                placeholder="Dàn ý, cấu trúc mở bài / thân bài / cụm từ..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openResourceLinker({
                      title: 'Liên kết Google Docs cho Template',
                      linkedIds: tplResourceId ? [tplResourceId] : [],
                      defaultCategory: 'IELTS',
                      onSave: (ids) => setTplResourceId(ids[0]),
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-dashed border-zinc-300 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {tplResourceId ? 'Đã gắn link' : 'Gắn tài liệu'}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900"
                >
                  Lưu Template
                </button>
              </div>
            </form>

            <div className="mt-4 space-y-2.5">
              {filteredTemplates.length === 0 ? (
                <p className="text-xs text-zinc-500">Chưa có template nào cho mục này.</p>
              ) : (
                filteredTemplates.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <TagBadge>{IELTS_SKILL_META[tpl.skill].shortLabel}</TagBadge>
                        <span className="text-xs font-semibold">{tpl.title}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => void copyTemplate(tpl.id, tpl.content)}
                          className="rounded p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800"
                          title="Copy nội dung"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteIeltsTemplate(tpl.id)}
                          className="rounded p-1 text-zinc-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {copiedId === tpl.id && (
                      <span className="text-[10px] text-emerald-500">Đã sao chép!</span>
                    )}
                    <p className="mt-2 whitespace-pre-wrap text-xs text-zinc-600 dark:text-zinc-400">
                      {tpl.content}
                    </p>
                    {tpl.resourceId && <div className="mt-2">{renderResourceBadge(tpl.resourceId)}</div>}
                  </div>
                ))
              )}
            </div>
          </Surface>

          <Surface className="p-5">
            <h2 className="mb-3 text-sm font-semibold">
              Tài liệu IELTS trong Vault ({ieltsResources.length})
            </h2>
            {ieltsResources.length === 0 ? (
              <p className="text-xs text-zinc-500">
                Các tài nguyên có chủ đề hoặc tag &ldquo;IELTS&rdquo; sẽ hiển thị tại đây.
              </p>
            ) : (
              <div className="space-y-2">
                {ieltsResources.map((res) => (
                  <a
                    key={res.id}
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-xs hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <ResourceIcon icon={res.icon} className="h-3.5 w-3.5 text-zinc-500" />
                      <span className="truncate font-medium">{res.title}</span>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                  </a>
                ))}
              </div>
            )}
          </Surface>
        </div>
      </div>
    </div>
  )
}

