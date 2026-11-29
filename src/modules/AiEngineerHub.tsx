import React, { useState } from 'react'
import { Check, Cpu, ExternalLink, FolderGit2, Link2, Plus, Trash2 } from 'lucide-react'
import { EmptyState, PageHeader, Surface, TagBadge } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type { AIProjectItem, AITrackName } from '../types/os'

const TRACKS: AITrackName[] = [
  'Python & Math',
  'Machine Learning',
  'Deep Learning',
  'RAG & LLMs',
  'AI Agents',
  'MLOps',
]

export function AiEngineerHub() {
  const {
    snapshot,
    addAiTrackItem,
    toggleAiTrackItem,
    deleteAiTrackItem,
    addAiProject,
    updateAiProject,
    deleteAiProject,
    openResourceLinker,
  } = useOS()

  const [selectedTrack, setSelectedTrack] = useState<'All' | AITrackName>('All')
  const [itemTrack, setItemTrack] = useState<AITrackName>('RAG & LLMs')
  const [itemTitle, setItemTitle] = useState('')
  const [itemNotes, setItemNotes] = useState('')
  const [itemResourceId, setItemResourceId] = useState<string | undefined>()

  const [projName, setProjName] = useState('')
  const [projStack, setProjStack] = useState('')
  const [projStatus, setProjStatus] = useState<AIProjectItem['status']>('Building')
  const [projResourceId, setProjResourceId] = useState<string | undefined>()

  const visibleRoadmap =
    selectedTrack === 'All'
      ? snapshot.aiRoadmap
      : snapshot.aiRoadmap.filter((i) => i.track === selectedTrack)

  const doneCount = snapshot.aiRoadmap.filter((i) => i.completed).length
  const totalCount = snapshot.aiRoadmap.length
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault()
    if (!itemTitle.trim()) return
    addAiTrackItem({
      track: itemTrack,
      title: itemTitle.trim(),
      notes: itemNotes.trim(),
      completed: false,
      resourceId: itemResourceId,
    })
    setItemTitle('')
    setItemNotes('')
    setItemResourceId(undefined)
  }

  const handleAddProject = (e: React.FormEvent) => {
    e.preventDefault()
    if (!projName.trim()) return
    addAiProject({
      name: projName.trim(),
      stack: projStack
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: projStatus,
      notes: '',
      resourceId: projResourceId,
    })
    setProjName('')
    setProjStack('')
    setProjResourceId(undefined)
  }

  const renderResLink = (resId?: string) => {
    if (!resId) return null
    const res = snapshot.resources.find((r) => r.id === resId)
    if (!res) return null
    return (
      <a
        href={res.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded border border-zinc-200 px-2 py-0.5 text-[11px] hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
      >
        {res.title} <ExternalLink className="h-3 w-3" />
      </a>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI Engineer Hub"
        subtitle="Modular Roadmap học tập (Python, ML, DL, RAG, AI Agents, MLOps), checklist kiến thức và GitHub projects."
        actions={
          <div className="rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-900">
            Tiến độ Roadmap:{' '}
            <span className="font-mono-num font-semibold">
              {doneCount}/{totalCount} ({pct}%)
            </span>
          </div>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setSelectedTrack('All')}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
            selectedTrack === 'All'
              ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
              : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
          }`}
        >
          Tất cả Tracks
        </button>
        {TRACKS.map((tr) => (
          <button
            key={tr}
            type="button"
            onClick={() => {
              setSelectedTrack(tr)
              setItemTrack(tr)
            }}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
              selectedTrack === tr
                ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'border border-zinc-200 bg-white text-zinc-600 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-400'
            }`}
          >
            {tr}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Knowledge Checklist */}
        <div className="space-y-4 lg:col-span-7">
          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Thêm chủ đề vào Roadmap</h2>
            <form onSubmit={handleAddChecklist} className="space-y-2.5">
              <div className="grid gap-2 sm:grid-cols-3">
                <select
                  value={itemTrack}
                  onChange={(e) => setItemTrack(e.target.value as AITrackName)}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  {TRACKS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  placeholder="Kiến thức / Kỹ năng cần nắm..."
                  className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950 sm:col-span-2"
                />
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() =>
                    openResourceLinker({
                      title: 'Gắn tài liệu học AI',
                      linkedIds: itemResourceId ? [itemResourceId] : [],
                      defaultCategory: 'AI Engineer',
                      onSave: (ids) => setItemResourceId(ids[0]),
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-dashed border-zinc-300 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {itemResourceId ? 'Đã chọn tài liệu' : 'Gắn tài liệu / Docs'}
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm mục
                </button>
              </div>
            </form>
          </Surface>

          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">
              Checklist kiến thức ({visibleRoadmap.length})
            </h2>
            {visibleRoadmap.length === 0 ? (
              <EmptyState
                icon={<Cpu className="h-5 w-5" />}
                title="Chưa có mục roadmap nào"
                description="Tự xây dựng lộ trình AI Engineer theo các track Python, ML, DL, RAG, AI Agents và MLOps."
              />
            ) : (
              <div className="space-y-2">
                {visibleRoadmap.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="flex items-start gap-2.5">
                      <button
                        type="button"
                        onClick={() => toggleAiTrackItem(item.id)}
                        className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          item.completed
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-zinc-300 dark:border-zinc-700'
                        }`}
                      >
                        {item.completed && <Check className="h-3 w-3" />}
                      </button>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <TagBadge>{item.track}</TagBadge>
                          <span
                            className={`text-xs font-medium ${
                              item.completed ? 'text-zinc-400 line-through' : ''
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        {item.resourceId && <div className="mt-1.5">{renderResLink(item.resourceId)}</div>}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteAiTrackItem(item.id)}
                      className="rounded p-1 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Surface>
        </div>

        {/* GitHub & Engineering Projects */}
        <div className="space-y-4 lg:col-span-5">
          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Thêm GitHub / AI Project</h2>
            <form onSubmit={handleAddProject} className="space-y-2.5">
              <input
                type="text"
                required
                value={projName}
                onChange={(e) => setProjName(e.target.value)}
                placeholder="Tên project (ví dụ: Multi-Agent RAG Assistant)..."
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={projStack}
                  onChange={(e) => setProjStack(e.target.value)}
                  placeholder="Stack (PyTorch, LangGraph...)"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <select
                  value={projStatus}
                  onChange={(e) => setProjStatus(e.target.value as AIProjectItem['status'])}
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="Planning">Planning</option>
                  <option value="Building">Building</option>
                  <option value="Shipped">Shipped</option>
                </select>
              </div>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() =>
                    openResourceLinker({
                      title: 'Gắn GitHub Repo / Demo Link',
                      linkedIds: projResourceId ? [projResourceId] : [],
                      defaultCategory: 'AI Engineer',
                      onSave: (ids) => setProjResourceId(ids[0]),
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-dashed border-zinc-300 px-2.5 py-1 text-xs text-zinc-600 dark:border-zinc-700 dark:text-zinc-300"
                >
                  <Link2 className="h-3.5 w-3.5" />
                  {projResourceId ? 'Đã gắn Repo' : 'Gắn GitHub URL'}
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  Lưu Project
                </button>
              </div>
            </form>
          </Surface>

          <Surface className="p-4">
            <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
              <FolderGit2 className="h-4 w-4" /> Projects ({snapshot.aiProjects.length})
            </h2>
            {snapshot.aiProjects.length === 0 ? (
              <p className="text-xs text-zinc-500">Chưa có project nào được ghi nhận.</p>
            ) : (
              <div className="space-y-2.5">
                {snapshot.aiProjects.map((p) => (
                  <div
                    key={p.id}
                    className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs font-semibold">{p.name}</div>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {p.stack.map((s) => (
                            <TagBadge key={s}>{s}</TagBadge>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <select
                          value={p.status}
                          onChange={(e) =>
                            updateAiProject(p.id, {
                              status: e.target.value as AIProjectItem['status'],
                            })
                          }
                          className="rounded border border-zinc-200 bg-white px-1.5 py-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-950"
                        >
                          <option value="Planning">Planning</option>
                          <option value="Building">Building</option>
                          <option value="Shipped">Shipped</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => deleteAiProject(p.id)}
                          className="rounded p-1 text-zinc-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {p.resourceId && <div className="mt-2">{renderResLink(p.resourceId)}</div>}
                  </div>
                ))}
              </div>
            )}
          </Surface>
        </div>
      </div>
    </div>
  )
}

