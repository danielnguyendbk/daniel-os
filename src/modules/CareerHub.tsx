import React, { useState } from 'react'
import { Briefcase, ExternalLink, Link2, Plus, Trash2 } from 'lucide-react'
import { EmptyState, PageHeader, Surface } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type { JobApplication } from '../types/os'
import { formatDateOnly } from '../utils/date'

const STAGES: JobApplication['stage'][] = [
  'Wishlist',
  'Applied',
  'OA',
  'Interview',
  'Offer',
  'Rejected',
]

export function CareerHub() {
  const {
    snapshot,
    updateCareerProfile,
    addJobApplication,
    updateJobApplication,
    deleteJobApplication,
    openResourceLinker,
  } = useOS()

  const [company, setCompany] = useState('')
  const [role, setRole] = useState('')
  const [stage, setStage] = useState<JobApplication['stage']>('Wishlist')
  const [deadline, setDeadline] = useState('')
  const [interviewDate, setInterviewDate] = useState('')
  const [notes, setNotes] = useState('')

  const handleAddApp = (e: React.FormEvent) => {
    e.preventDefault()
    if (!company.trim() || !role.trim()) return
    addJobApplication({
      company: company.trim(),
      role: role.trim(),
      stage,
      deadline: deadline || undefined,
      interviewDate: interviewDate || undefined,
      notes: notes.trim(),
    })
    setCompany('')
    setRole('')
    setDeadline('')
    setInterviewDate('')
    setNotes('')
  }

  const renderProfileLink = (
    label: string,
    field: 'cvResourceId' | 'portfolioResourceId' | 'linkedinResourceId',
  ) => {
    const resId = snapshot.careerProfile[field]
    const res = snapshot.resources.find((r) => r.id === resId)
    return (
      <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
        <div className="min-w-0">
          <div className="text-xs font-medium text-zinc-500">{label}</div>
          {res ? (
            <a
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-zinc-900 hover:underline dark:text-zinc-100"
            >
              {res.title} <ExternalLink className="h-3 w-3" />
            </a>
          ) : (
            <div className="mt-0.5 text-xs text-zinc-400">Chưa gắn URL</div>
          )}
        </div>
        <button
          type="button"
          onClick={() =>
            openResourceLinker({
              title: `Chọn liên kết cho ${label}`,
              linkedIds: resId ? [resId] : [],
              defaultCategory: 'Career',
              onSave: (ids) => updateCareerProfile({ [field]: ids[0] }),
            })
          }
          className="inline-flex items-center gap-1 rounded-md border border-zinc-200 px-2.5 py-1 text-xs hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
        >
          <Link2 className="h-3 w-3" /> {res ? 'Đổi' : 'Gắn'}
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Career Hub"
        subtitle="Quản lý CV, Portfolio, LinkedIn, danh sách công ty mục tiêu, đơn ứng tuyển và lịch phỏng vấn."
      />

      {/* Profile Links */}
      <Surface className="p-5">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-sm font-semibold">Hồ sơ cá nhân</h2>
          <input
            type="text"
            value={snapshot.careerProfile.headline}
            onChange={(e) => updateCareerProfile({ headline: e.target.value })}
            placeholder="Tiêu đề nghề nghiệp..."
            className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950 sm:w-72"
          />
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {renderProfileLink('CV / Resume', 'cvResourceId')}
          {renderProfileLink('Portfolio Website', 'portfolioResourceId')}
          {renderProfileLink('LinkedIn Profile', 'linkedinResourceId')}
        </div>
      </Surface>

      {/* Applications */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Surface className="h-fit p-5 lg:col-span-4">
          <h2 className="mb-3 text-sm font-semibold">Thêm đơn ứng tuyển</h2>
          <form onSubmit={handleAddApp} className="space-y-3">
            <input
              type="text"
              required
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Tên công ty *"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <input
              type="text"
              required
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="Vị trí (ví dụ: AI Engineer Intern) *"
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value as JobApplication['stage'])}
              className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              {STAGES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[10px] text-zinc-500">Hạn nộp</label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-[10px] text-zinc-500">Lịch phỏng vấn</label>
                <input
                  type="datetime-local"
                  value={interviewDate}
                  onChange={(e) => setInterviewDate(e.target.value)}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
            </div>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Ghi chú JD, vòng phỏng vấn..."
              className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Plus className="h-3.5 w-3.5" /> Lưu đơn ứng tuyển
            </button>
          </form>
        </Surface>

        <div className="space-y-2.5 lg:col-span-8">
          {snapshot.applications.length === 0 ? (
            <EmptyState
              icon={<Briefcase className="h-5 w-5" />}
              title="Chưa có đơn ứng tuyển nào"
              description="Theo dõi các công ty mục tiêu, trạng thái OA/Interview và lịch phỏng vấn tại đây."
            />
          ) : (
            snapshot.applications.map((app) => (
              <Surface key={app.id} className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-semibold">
                      {app.company} — {app.role}
                    </h3>
                    <div className="mt-1 flex flex-wrap gap-3 text-xs text-zinc-500">
                      {app.deadline && <span>Hạn: {formatDateOnly(app.deadline)}</span>}
                      {app.interviewDate && (
                        <span>PV: {new Date(app.interviewDate).toLocaleString('vi-VN')}</span>
                      )}
                    </div>
                    {app.notes && (
                      <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400">{app.notes}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={app.stage}
                      onChange={(e) =>
                        updateJobApplication(app.id, {
                          stage: e.target.value as JobApplication['stage'],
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
                      onClick={() => deleteJobApplication(app.id)}
                      className="rounded p-1 text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Surface>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

