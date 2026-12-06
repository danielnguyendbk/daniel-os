import React, { useMemo, useState } from 'react'
import {
  Edit3,
  ExternalLink,
  Pin,
  Plus,
  Search,
  Trash2,
  Vault,
  X,
} from 'lucide-react'
import { EmptyState, PageHeader, Surface, TagBadge } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import type { ResourceIconKey, ResourceItem, ResourceType } from '../types/os'
import { RESOURCE_ICON_MAP, ResourceIcon } from '../utils/icons'
import { isValidHttpUrl } from '../utils/validation'

const TYPES: ResourceType[] = [
  'Google Docs',
  'Notion',
  'GitHub',
  'PDF',
  'Website',
  'Video',
  'Other',
]

export function KnowledgeVault() {
  const {
    snapshot,
    addResource,
    updateResource,
    deleteResource,
    togglePinResource,
    vaultCategoryFilter,
    setVaultCategoryFilter,
  } = useOS()

  const [query, setQuery] = useState('')
  const [filterType, setFilterType] = useState<string>('all')
  const filterCategory = vaultCategoryFilter
  const setFilterCategory = setVaultCategoryFilter
  const [onlyPinned, setOnlyPinned] = useState(false)

  // Modal state
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [type, setType] = useState<ResourceType>('Google Docs')
  const [icon, setIcon] = useState<ResourceIconKey>('file-text')
  const [category, setCategory] = useState('IELTS')
  const [tagsRaw, setTagsRaw] = useState('')
  const [notes, setNotes] = useState('')
  const [pinned, setPinned] = useState(false)
  const [error, setError] = useState('')

  const categories = useMemo(() => {
    const set = new Set<string>()
    for (const r of snapshot.resources) {
      if (r.category) set.add(r.category)
    }
    return Array.from(set).sort()
  }, [snapshot.resources])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return snapshot.resources.filter((r) => {
      if (onlyPinned && !r.pinned) return false
      if (filterType !== 'all' && r.type !== filterType) return false
      if (filterCategory !== 'all' && r.category !== filterCategory) return false
      if (q) {
        const hit =
          r.title.toLowerCase().includes(q) ||
          r.url.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q) ||
          r.tags.some((t) => t.toLowerCase().includes(q))
        if (!hit) return false
      }
      return true
    })
  }, [snapshot.resources, query, filterType, filterCategory, onlyPinned])

  const getLinkedUsageCount = (resId: string) => {
    const tCount = snapshot.tasks.filter((t) => t.resourceIds.includes(resId)).length
    const cCount = snapshot.courses.filter((c) => c.resourceIds.includes(resId)).length
    const eCount = snapshot.exams.filter((e) => e.resourceIds.includes(resId)).length
    const aCount = snapshot.assignments.filter((a) => a.resourceIds.includes(resId)).length
    const iCount = snapshot.ieltsLogs.filter((l) => l.resourceId === resId).length
    return tCount + cCount + eCount + aCount + iCount
  }

  const openCreate = () => {
    setEditingId(null)
    setTitle('')
    setUrl('')
    setType('Google Docs')
    setIcon('file-text')
    setCategory('IELTS')
    setTagsRaw('')
    setNotes('')
    setPinned(false)
    setError('')
    setModalOpen(true)
  }

  const openEdit = (res: ResourceItem) => {
    setEditingId(res.id)
    setTitle(res.title)
    setUrl(res.url)
    setType(res.type)
    setIcon(res.icon)
    setCategory(res.category)
    setTagsRaw(res.tags.join(', '))
    setNotes(res.notes)
    setPinned(res.pinned)
    setError('')
    setModalOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Vui lòng nhập tên tài nguyên.')
      return
    }
    if (!isValidHttpUrl(url)) {
      setError('URL phải hợp lệ (bắt đầu bằng https:// hoặc http://).')
      return
    }
    const tags = tagsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)

    const payload = {
      title: title.trim(),
      url: url.trim(),
      type,
      icon,
      category: category.trim() || 'General',
      tags,
      notes: notes.trim(),
      pinned,
    }

    if (editingId) {
      updateResource(editingId, payload)
    } else {
      addResource(payload)
    }
    setModalOpen(false)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Knowledge Vault · Universal Resource Manager"
        subtitle="Lưu trữ URL tài liệu (Google Docs, Notion, GitHub, PDF, Website) theo chủ đề — không sao chép nội dung Google Drive."
        actions={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
          >
            <Plus className="h-3.5 w-3.5" /> Thêm tài nguyên
          </button>
        }
      />

      <Surface className="flex flex-col gap-2.5 p-3 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="flex min-w-0 w-full flex-1 items-center gap-2 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950 sm:min-w-[200px]">
          <Search className="h-3.5 w-3.5 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên, URL, tag, ghi chú..."
            className="w-full bg-transparent text-xs focus:outline-none"
          />
        </div>

        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="all">Tất cả loại</option>
          {TYPES.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-800 dark:bg-zinc-950"
        >
          <option value="all">Mọi chủ đề</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setOnlyPinned((v) => !v)}
          className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition ${
            onlyPinned
              ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
              : 'border-zinc-200 text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-400'
          }`}
        >
          <Pin className="h-3.5 w-3.5" /> Đã ghim
        </button>
      </Surface>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Vault className="h-5 w-5" />}
          title="Chưa có tài nguyên nào"
          description="Thêm đường dẫn Google Docs, Notion, GitHub repo, PDF hoặc website học tập của bạn. Mỗi tài nguyên có thể gắn với nhiều task."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
            >
              + Thêm URL đầu tiên
            </button>
          }
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((res) => {
            const linkedCount = getLinkedUsageCount(res.id)
            return (
              <Surface key={res.id} className="flex flex-col justify-between p-4">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900">
                        <ResourceIcon icon={res.icon} className="h-4 w-4 text-zinc-600 dark:text-zinc-300" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                          {res.title}
                        </h3>
                        <p className="truncate text-[11px] text-zinc-500">{res.url}</p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => togglePinResource(res.id)}
                      title={res.pinned ? 'Bỏ ghim khỏi Command Center' : 'Ghim lên Command Center'}
                      className={`rounded p-1.5 transition ${
                        res.pinned
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800'
                      }`}
                    >
                      <Pin className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <TagBadge>{res.type}</TagBadge>
                    <TagBadge tone="indigo">{res.category}</TagBadge>
                    {linkedCount > 0 && (
                      <TagBadge tone="emerald">Đang gắn: {linkedCount}</TagBadge>
                    )}
                  </div>

                  {res.notes && (
                    <p className="mt-2.5 line-clamp-2 text-xs text-zinc-600 dark:text-zinc-400">
                      {res.notes}
                    </p>
                  )}

                  {res.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {res.tags.map((t) => (
                        <span
                          key={t}
                          className="rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
                        >
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3 dark:border-zinc-800">
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-zinc-200"
                  >
                    Mở tài liệu <ExternalLink className="h-3 w-3" />
                  </a>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(res)}
                      className="rounded p-1.5 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteResource(res.id)}
                      className="rounded p-1.5 text-zinc-500 hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Surface>
            )
          })}
        </div>
      )}

      {/* Modal Add/Edit Resource */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-lg rounded-xl border border-zinc-200 bg-white p-5 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-4 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
              <h3 className="text-sm font-semibold">
                {editingId ? 'Chỉnh sửa tài nguyên' : 'Thêm tài nguyên mới'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded p-1 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500">
                  Tên hiển thị *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Writing Task 2 Essay Bank"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500">
                  URL tài nguyên *
                </label>
                <input
                  type="text"
                  required
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Loại</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as ResourceType)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Icon</label>
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value as ResourceIconKey)}
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  >
                    {Object.entries(RESOURCE_ICON_MAP).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">Chủ đề</label>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="IELTS, University, AI..."
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-500">
                    Tags (phân cách dấu phẩy)
                  </label>
                  <input
                    type="text"
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    placeholder="writing, template, rag"
                    className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-500">Ghi chú</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-3 py-2 text-xs dark:border-zinc-700 dark:bg-zinc-900"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
                <input
                  type="checkbox"
                  checked={pinned}
                  onChange={(e) => setPinned(e.target.checked)}
                />
                Ghim tài nguyên này lên Command Center
              </label>

              {error && <p className="text-xs text-red-500">{error}</p>}

              <div className="flex justify-end gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 dark:border-zinc-800 dark:text-zinc-300"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  {editingId ? 'Cập nhật' : 'Lưu tài nguyên'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

