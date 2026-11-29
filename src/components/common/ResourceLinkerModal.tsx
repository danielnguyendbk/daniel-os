import React, { useEffect, useMemo, useState } from 'react'
import { Check, ExternalLink, Plus, Search, X } from 'lucide-react'
import { useOS } from '../../context/OSContext'
import type { ResourceIconKey, ResourceType } from '../../types/os'
import { RESOURCE_ICON_MAP, ResourceIcon } from '../../utils/icons'
import { isValidHttpUrl } from '../../utils/validation'

const RESOURCE_TYPES: ResourceType[] = [
  'Google Docs',
  'Notion',
  'GitHub',
  'PDF',
  'Website',
  'Video',
  'Other',
]

export function ResourceLinkerModal() {
  const { snapshot, resourceLinkerTarget, closeResourceLinker, addResource } = useOS()
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [showCreate, setShowCreate] = useState(false)

  // Quick create resource state
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [type, setType] = useState<ResourceType>('Google Docs')
  const [icon, setIcon] = useState<ResourceIconKey>('file-text')
  const [category, setCategory] = useState('General')
  const [error, setError] = useState('')

  useEffect(() => {
    if (resourceLinkerTarget) {
      setSelectedIds(resourceLinkerTarget.linkedIds)
      setCategory(resourceLinkerTarget.defaultCategory || 'General')
      setQuery('')
      setShowCreate(false)
      setError('')
    }
  }, [resourceLinkerTarget])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return snapshot.resources
    return snapshot.resources.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.category.toLowerCase().includes(q) ||
        r.url.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q)),
    )
  }, [snapshot.resources, query])

  if (!resourceLinkerTarget) return null

  const toggleId = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const handleCreateAndLink = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) {
      setError('Vui lòng nhập tên tài nguyên.')
      return
    }
    if (!isValidHttpUrl(url)) {
      setError('Đường dẫn URL không hợp lệ (ví dụ: https://docs.google.com/...).')
      return
    }
    const created = addResource({
      title: title.trim(),
      url: url.trim(),
      type,
      icon,
      category: category.trim() || 'General',
      tags: [],
      notes: '',
      pinned: false,
    })
    setSelectedIds((prev) => [...prev, created.id])
    setTitle('')
    setUrl('')
    setError('')
    setShowCreate(false)
  }

  const handleSave = () => {
    resourceLinkerTarget.onSave(selectedIds)
    closeResourceLinker()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <div className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Liên kết tài nguyên
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              {resourceLinkerTarget.title}
            </p>
          </div>
          <button
            type="button"
            onClick={closeResourceLinker}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex items-center gap-2 border-b border-zinc-200 px-4 py-2.5 dark:border-zinc-800">
          <Search className="h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm tài nguyên theo tên, URL, chủ đề..."
            className="w-full bg-transparent text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100"
          />
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1 rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            <Plus className="h-3.5 w-3.5" />
            Thêm URL mới
          </button>
        </div>

        {showCreate && (
          <form
            onSubmit={handleCreateAndLink}
            className="space-y-3 border-b border-zinc-200 bg-zinc-50/70 p-4 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <div className="grid gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Tên hiển thị *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ví dụ: Google Docs Writing Task 2"
                  className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  URL tài liệu *
                </label>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://docs.google.com/..."
                  className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Loại tài nguyên
                </label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as ResourceType)}
                  className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                >
                  {RESOURCE_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-600 dark:text-zinc-400">
                  Icon & Chủ đề
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={icon}
                    onChange={(e) => setIcon(e.target.value as ResourceIconKey)}
                    className="w-1/2 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                  >
                    {Object.entries(RESOURCE_ICON_MAP).map(([key, val]) => (
                      <option key={key} value={key}>
                        {val.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="Chủ đề"
                    className="w-1/2 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
                  />
                </div>
              </div>
            </div>
            {error && <p className="text-xs text-red-500">{error}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="rounded-md px-2.5 py-1 text-xs text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-md bg-zinc-900 px-3 py-1 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Tạo & Chọn
              </button>
            </div>
          </form>
        )}

        <div className="flex-1 space-y-1 overflow-y-auto p-3">
          {filtered.length === 0 ? (
            <p className="py-8 text-center text-xs text-zinc-500">
              Chưa có tài nguyên nào khớp. Nhấn &ldquo;Thêm URL mới&rdquo; ở trên để tạo và liên kết ngay.
            </p>
          ) : (
            filtered.map((res) => {
              const checked = selectedIds.includes(res.id)
              return (
                <div
                  key={res.id}
                  onClick={() => toggleId(res.id)}
                  className={`flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 transition ${
                    checked
                      ? 'border-zinc-900 bg-zinc-100/80 dark:border-zinc-300 dark:bg-zinc-900'
                      : 'border-zinc-200 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                        checked
                          ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900'
                          : 'border-zinc-300 dark:border-zinc-700'
                      }`}
                    >
                      {checked && <Check className="h-3 w-3" />}
                    </div>
                    <ResourceIcon icon={res.icon} className="h-4 w-4 shrink-0 text-zinc-500" />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-medium text-zinc-900 dark:text-zinc-100">
                        {res.title}
                      </div>
                      <div className="truncate text-xs text-zinc-500">
                        {res.type} · {res.category} · {res.url}
                      </div>
                    </div>
                  </div>
                  <a
                    href={res.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="ml-2 rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-800 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
                    title="Mở URL"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )
            })
          )}
        </div>

        <div className="flex items-center justify-between border-t border-zinc-200 px-4 py-3 dark:border-zinc-800">
          <span className="text-xs text-zinc-500">
            Đã chọn {selectedIds.length} tài nguyên
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={closeResourceLinker}
              className="rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="rounded-lg bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
            >
              Lưu liên kết
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

