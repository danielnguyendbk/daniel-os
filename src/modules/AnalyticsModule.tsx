import { useMemo, useState } from 'react'
import { BarChart3 } from 'lucide-react'
import { EmptyState, PageHeader, Surface } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { getLastNDaysKeys, parseDateSafe, toLocalDateKey } from '../utils/date'

export function AnalyticsModule() {
  const { snapshot } = useOS()
  const [range, setRange] = useState<'day' | 'week' | 'month'>('week')

  const dayCount = range === 'day' ? 1 : range === 'week' ? 7 : 30
  const dateKeys = useMemo(() => getLastNDaysKeys(dayCount), [dayCount])
  const dateSet = useMemo(() => new Set(dateKeys), [dateKeys])

  const stats = useMemo(() => {
    const completedInPeriod = snapshot.tasks.filter((t) => {
      if (t.status !== 'done' || !t.completedAt) return false
      const d = parseDateSafe(t.completedAt)
      return d ? dateSet.has(toLocalDateKey(d)) : false
    })

    const ieltsInPeriod = snapshot.ieltsLogs.filter((l) => dateSet.has(l.date))
    const ieltsMinutes = ieltsInPeriod.reduce((s, l) => s + l.durationMinutes, 0)

    const estimatedTaskMinutes = completedInPeriod.reduce(
      (s, t) => s + (t.estimatedMinutes ?? 0),
      0,
    )

    const totalTasks = snapshot.tasks.length
    const totalDone = snapshot.tasks.filter((t) => t.status === 'done').length
    const overallCompletion = totalTasks ? Math.round((totalDone / totalTasks) * 100) : 0

    // Category distribution
    const byCategory = new Map<string, { total: number; done: number }>()
    for (const t of snapshot.tasks) {
      const curr = byCategory.get(t.category) ?? { total: 0, done: 0 }
      curr.total += 1
      if (t.status === 'done') curr.done += 1
      byCategory.set(t.category, curr)
    }

    // Daily bar data
    const dailySeries = dateKeys.map((key) => {
      const tasksDone = snapshot.tasks.filter((t) => {
        if (t.status !== 'done' || !t.completedAt) return false
        const d = parseDateSafe(t.completedAt)
        return d ? toLocalDateKey(d) === key : false
      }).length
      const studyMinutes = snapshot.ieltsLogs
        .filter((l) => l.date === key)
        .reduce((s, l) => s + l.durationMinutes, 0)
      return { key, tasksDone, studyMinutes }
    })

    return {
      completedCount: completedInPeriod.length,
      ieltsMinutes,
      totalStudyMinutes: ieltsMinutes + estimatedTaskMinutes,
      overallCompletion,
      byCategory: Array.from(byCategory.entries()),
      dailySeries,
    }
  }, [snapshot.tasks, snapshot.ieltsLogs, dateKeys, dateSet])

  const maxTasksBar = Math.max(1, ...stats.dailySeries.map((d) => d.tasksDone))

  const hasAnyData =
    snapshot.tasks.length > 0 ||
    snapshot.ieltsLogs.length > 0 ||
    snapshot.aiRoadmap.length > 0

  return (
    <div className="space-y-6">
      <PageHeader
        title="Analytics"
        subtitle="Thống kê dựa trên 100% dữ liệu thực tế: hoàn thành công việc, thời gian học và tiến độ mục tiêu."
        actions={
          <div className="flex rounded-lg border border-zinc-200 bg-white p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
            {(
              [
                { id: 'day', label: 'Hôm nay' },
                { id: 'week', label: '7 ngày' },
                { id: 'month', label: '30 ngày' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRange(opt.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium ${
                  range === opt.id
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      {!hasAnyData ? (
        <EmptyState
          icon={<BarChart3 className="h-5 w-5" />}
          title="Chưa có dữ liệu thống kê"
          description="Khi bạn tạo/hoàn thành task hoặc ghi nhật ký luyện tập IELTS, biểu đồ và chỉ số hiệu suất sẽ tự động cập nhật."
        />
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Surface className="p-4">
              <div className="text-xs text-zinc-500">Task hoàn thành ({dayCount} ngày)</div>
              <div className="font-mono-num mt-1 text-2xl font-semibold">
                {stats.completedCount}
              </div>
              <div className="mt-1 text-[11px] text-zinc-500">
                Tỷ lệ tích lũy: {stats.overallCompletion}%
              </div>
            </Surface>

            <Surface className="p-4">
              <div className="text-xs text-zinc-500">Thời gian học ghi nhận ({dayCount} ngày)</div>
              <div className="font-mono-num mt-1 text-2xl font-semibold">
                {stats.totalStudyMinutes} phút
              </div>
              <div className="mt-1 text-[11px] text-zinc-500">
                Trong đó IELTS: {stats.ieltsMinutes} phút
              </div>
            </Surface>

            <Surface className="p-4">
              <div className="text-xs text-zinc-500">AI Roadmap hoàn thành</div>
              <div className="font-mono-num mt-1 text-2xl font-semibold">
                {snapshot.aiRoadmap.filter((x) => x.completed).length}/{snapshot.aiRoadmap.length}
              </div>
              <div className="mt-1 text-[11px] text-zinc-500">
                Research: {snapshot.researchProjects.length} dự án
              </div>
            </Surface>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            <Surface className="p-5 lg:col-span-7">
              <h2 className="mb-4 text-sm font-semibold">
                Nhịp độ hoàn thành Task ({dayCount} ngày)
              </h2>
              <div className="flex h-44 items-end gap-1.5">
                {stats.dailySeries.map((d) => {
                  const hPct = Math.round((d.tasksDone / maxTasksBar) * 100)
                  return (
                    <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
                      <div className="flex h-36 w-full items-end">
                        <div
                          title={`${d.key}: ${d.tasksDone} task, ${d.studyMinutes} phút IELTS`}
                          className="w-full rounded-t bg-zinc-900 transition-all dark:bg-zinc-200"
                          style={{ height: `${Math.max(4, hPct)}%` }}
                        />
                      </div>
                      {dayCount <= 14 && (
                        <span className="font-mono-num text-[10px] text-zinc-500">
                          {d.key.slice(8)}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </Surface>

            <Surface className="p-5 lg:col-span-5">
              <h2 className="mb-4 text-sm font-semibold">Phân bổ theo danh mục</h2>
              {stats.byCategory.length === 0 ? (
                <p className="text-xs text-zinc-500">Chưa có task theo danh mục.</p>
              ) : (
                <div className="space-y-3">
                  {stats.byCategory.map(([cat, data]) => {
                    const pct = Math.round((data.done / data.total) * 100)
                    return (
                      <div key={cat}>
                        <div className="mb-1 flex justify-between text-xs">
                          <span>{cat}</span>
                          <span className="font-mono-num text-zinc-500">
                            {data.done}/{data.total} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                          <div
                            className="h-full rounded-full bg-zinc-900 dark:bg-zinc-100"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </Surface>
          </div>
        </>
      )}
    </div>
  )
}

