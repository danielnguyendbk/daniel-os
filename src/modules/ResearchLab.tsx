import React, { useState } from 'react'
import { FlaskConical, Plus, Trash2 } from 'lucide-react'
import {
  EmptyState,
  LinkedResourcePills,
  PageHeader,
  Surface,
} from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type { ResearchProject } from '../types/os'
import { formatDateOnly } from '../utils/date'

const STAGES: ResearchProject['stage'][] = [
  'Idea',
  'Literature',
  'Experiment',
  'Writing',
  'Submitted',
]

export function ResearchLab() {
  const {
    snapshot,
    addResearchProject,
    updateResearchProject,
    deleteResearchProject,
    openResourceLinker,
  } = useOS()

  const [title, setTitle] = useState('')
  const [stage, setStage] = useState<ResearchProject['stage']>('Idea')
  const [deadline, setDeadline] = useState('')
  const [hypothesis, setHypothesis] = useState('')
  const [resultNotes, setResultNotes] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    addResearchProject({
      title: title.trim(),
      stage,
      deadline: deadline || undefined,
      hypothesis: hypothesis.trim(),
      resultNotes: resultNotes.trim(),
      resourceIds: [],
    })
    setTitle('')
    setDeadline('')
    setHypothesis('')
    setResultNotes('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research Lab"
        subtitle="Quản lý dự án nghiên cứu, paper, giả thuyết, thực nghiệm, kết quả và deadline."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <Surface className="h-fit p-5 lg:col-span-4">
          <h2 className="mb-3 text-sm font-semibold">Tạo Research Project / Paper</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Tên đề tài / Paper..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={stage}
                onChange={(e) => setStage(e.target.value as ResearchProject['stage'])}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              >
                {STAGES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
              <input
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
            <textarea
              rows={2}
              value={hypothesis}
              onChange={(e) => setHypothesis(e.target.value)}
              placeholder="Ý tưởng / Giả thuyết nghiên cứu..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <textarea
              rows={2}
              value={resultNotes}
              onChange={(e) => setResultNotes(e.target.value)}
              placeholder="Ghi chú thực nghiệm / Kết quả..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" /> Thêm dự án
            </button>
          </form>
        </Surface>

        <div className="space-y-3 lg:col-span-8">
          {snapshot.researchProjects.length === 0 ? (
            <EmptyState
              icon={<FlaskConical className="h-5 w-5" />}
              title="Chưa có dự án nghiên cứu nào"
              description="Theo dõi ý tưởng paper, literature review, kết quả benchmark và liên kết trực tiếp tới PDF/Overleaf/GitHub."
            />
          ) : (
            snapshot.researchProjects.map((rp) => (
              <Surface key={rp.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">{rp.title}</h3>
                    {rp.deadline && (
                      <p className="font-mono-num mt-0.5 text-xs text-zinc-500">
                        Deadline: {formatDateOnly(rp.deadline)}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={rp.stage}
                      onChange={(e) =>
                        updateResearchProject(rp.id, {
                          stage: e.target.value as ResearchProject['stage'],
                        })
                      }
                      className="rounded-md border border-zinc-200 bg-white px-2 py-1 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                    >
                      {STAGES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteResearchProject(rp.id)}
                      className="rounded p-1 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {rp.hypothesis && (
                  <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
                    <span className="font-medium">Giả thuyết:</span> {rp.hypothesis}
                  </p>
                )}
                {rp.resultNotes && (
                  <p className="mt-1 text-xs text-zinc-500">
                    <span className="font-medium">Thực nghiệm:</span> {rp.resultNotes}
                  </p>
                )}
                <div className="mt-3">
                  <LinkedResourcePills
                    resourceIds={rp.resourceIds}
                    onEditLinks={() =>
                      openResourceLinker({
                        title: `Paper / Repo: ${rp.title}`,
                        linkedIds: rp.resourceIds,
                        defaultCategory: 'Research',
                        onSave: (ids) => updateResearchProject(rp.id, { resourceIds: ids }),
                      })
                    }
                  />
                </div>
              </Surface>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

