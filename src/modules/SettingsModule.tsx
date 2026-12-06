import React, { useRef, useState } from 'react'
import { Download, RefreshCw, Trash2, Upload } from 'lucide-react'
import { PageHeader, Surface } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { osRepository } from '../repositories/indexedDbRepository'

export function SettingsModule() {
  const {
    snapshot,
    updateSettings,
    exportWorkspaceJson,
    importWorkspaceJson,
    resetWorkspace,
    loadSandboxData,
  } = useOS()

  const fileInputRef = useRef<HTMLInputElement>(null)
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge')
  const [statusMessage, setStatusMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleExport = async () => {
    const json = await exportWorkspaceJson()
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `daniel-os-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
    setStatusMessage('Đã xuất toàn bộ dữ liệu DANIEL OS ra file JSON.')
    setErrorMessage('')
  }

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      await importWorkspaceJson(text, importMode)
      setStatusMessage(
        `Import thành công theo chế độ ${importMode === 'merge' ? 'Gộp dữ liệu' : 'Thay thế toàn bộ'}.`,
      )
      setErrorMessage('')
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Lỗi không xác định khi import JSON.')
      setStatusMessage('')
    } finally {
      e.target.value = ''
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dữ liệu & Cài đặt Hệ thống"
        subtitle="Tùy chỉnh thông tin cá nhân, giao diện, kiến trúc lưu trữ và Import/Export JSON."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Surface className="space-y-4 p-5">
          <h2 className="text-sm font-semibold">Cấu hình Workspace</h2>
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-zinc-500">Tên hiển thị</label>
              <input
                type="text"
                value={snapshot.settings.ownerName}
                onChange={(e) => updateSettings({ ownerName: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-zinc-500">Tagline</label>
              <input
                type="text"
                value={snapshot.settings.tagline}
                onChange={(e) => updateSettings({ tagline: e.target.value })}
                className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
              />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Học kỳ hiện tại</label>
                <input
                  type="text"
                  value={snapshot.settings.activeSemester}
                  onChange={(e) => updateSettings({ activeSemester: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Đơn vị tiền tệ</label>
                <input
                  type="text"
                  value={snapshot.settings.currency}
                  onChange={(e) => updateSettings({ currency: e.target.value })}
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Giao diện</label>
                <select
                  value={snapshot.settings.theme}
                  onChange={(e) =>
                    updateSettings({ theme: e.target.value as 'dark' | 'light' })
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="dark">Dark Mode (Mặc định)</option>
                  <option value="light">Light Mode</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs text-zinc-500">Daniel Assistant Engine</label>
                <select
                  value={snapshot.settings.aiProvider}
                  onChange={(e) =>
                    updateSettings({
                      aiProvider: e.target.value as 'rule-based' | 'gemini',
                    })
                  }
                  className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                >
                  <option value="rule-based">Rule-Based Engine (Offline)</option>
                  <option value="gemini">Gemini Adapter (Scaffold → Rule Engine)</option>
                </select>
              </div>
            </div>
          </div>
        </Surface>

        <Surface className="space-y-4 p-5">
          <h2 className="text-sm font-semibold">Repository & Backup JSON</h2>
          <p className="text-xs text-zinc-500">
            Storage Driver hiện tại:{' '}
            <span className="font-mono text-zinc-700 dark:text-zinc-300">
              {osRepository.driverName}
            </span>
            . Kiến trúc tách lớp <code>OSRepository</code> sẵn sàng chuyển sang Supabase.
          </p>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void handleExport()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-950"
            >
              <Download className="h-3.5 w-3.5" /> Export JSON
            </button>

            <select
              value={importMode}
              onChange={(e) => setImportMode(e.target.value as 'merge' | 'replace')}
              className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
            >
              <option value="merge">Import: Gộp với dữ liệu hiện tại</option>
              <option value="replace">Import: Thay thế toàn bộ</option>
            </select>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3.5 py-2 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
            >
              <Upload className="h-3.5 w-3.5" /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => void handleFileChange(e)}
              className="hidden"
            />
          </div>

          {statusMessage && <p className="text-xs text-emerald-500">{statusMessage}</p>}
          {errorMessage && <p className="text-xs text-red-500">{errorMessage}</p>}

          <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
            <div className="mb-2 text-xs font-medium text-zinc-500">Quản lý Workspace</div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  void loadSandboxData()
                  setStatusMessage('Đã nạp dữ liệu thử nghiệm (không chứa URL cá nhân giả).')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Tải dữ liệu thử nghiệm
              </button>
              <button
                type="button"
                onClick={() => {
                  void resetWorkspace()
                  setStatusMessage('Đã xóa sạch dữ liệu về trạng thái trống.')
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/5 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-500/10 dark:text-red-400"
              >
                <Trash2 className="h-3.5 w-3.5" /> Reset về trống
              </button>
            </div>
          </div>
        </Surface>
      </div>
    </div>
  )
}
