import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CalendarClock,
  CheckCircle2,
  Sparkles,
  Target,
  X,
} from 'lucide-react'
import { useOS } from '../../context/OSContext'
import { formatShortDateTime } from '../../utils/date'
import { LinkedResourcePills, TagBadge } from '../ui/Primitives'

export function DanielAssistantDrawer() {
  const {
    assistantDrawerOpen,
    setAssistantDrawerOpen,
    briefing,
    setActiveModule,
    setTaskStatus,
  } = useOS()

  if (!assistantDrawerOpen || !briefing) return null

  const navigateAndClose = (mod: Parameters<typeof setActiveModule>[0]) => {
    setActiveModule(mod)
    setAssistantDrawerOpen(false)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs"
      onClick={() => setAssistantDrawerOpen(false)}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-100 text-zinc-900 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100">
              <Bot className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                Daniel Assistant
              </h2>
              <p className="text-[11px] text-zinc-500">{briefing.providerLabel}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setAssistantDrawerOpen(false)}
            className="rounded-lg p-1.5 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Today's Mission */}
          <section className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-900/60">
            <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
              <Target className="h-3.5 w-3.5" />
              <span>TODAY&apos;S MISSION</span>
            </div>
            <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
              {briefing.todaysMission}
            </p>
          </section>

          {/* Next Best Action */}
          <section className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="mb-2 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-500">
                <Sparkles className="h-3.5 w-3.5" />
                NEXT BEST ACTION
              </span>
              <TagBadge
                tone={
                  briefing.nextBestAction.urgency === 'critical'
                    ? 'red'
                    : briefing.nextBestAction.urgency === 'high'
                      ? 'amber'
                      : 'neutral'
                }
              >
                {briefing.nextBestAction.urgency.toUpperCase()}
              </TagBadge>
            </div>
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              {briefing.nextBestAction.title}
            </h3>
            <p className="mt-1 text-xs text-zinc-500">{briefing.nextBestAction.subtitle}</p>
            <p className="mt-2 text-xs text-zinc-600 dark:text-zinc-300">
              {briefing.nextBestAction.reason}
            </p>
            {briefing.nextBestAction.resourceIds.length > 0 && (
              <div className="mt-3">
                <LinkedResourcePills resourceIds={briefing.nextBestAction.resourceIds} />
              </div>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigateAndClose(briefing.nextBestAction.module)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-zinc-700 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                Đi tới phân hệ <ArrowRight className="h-3.5 w-3.5" />
              </button>
              {briefing.nextBestAction.taskId && (
                <button
                  type="button"
                  onClick={() => setTaskStatus(briefing.nextBestAction.taskId!, 'done')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-200 dark:hover:bg-zinc-800"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Đánh dấu xong
                </button>
              )}
            </div>
          </section>

          {/* Daily Briefing */}
          <section className="space-y-2">
            <h4 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
              Daily Briefing
            </h4>
            <ul className="space-y-1.5 rounded-xl border border-zinc-200 p-3.5 text-xs text-zinc-700 dark:border-zinc-800 dark:text-zinc-300">
              {briefing.dailyBriefing.map((line, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-zinc-400" />
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* At-Risk Goals */}
          <section className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              Nguy cơ chậm tiến độ ({briefing.atRiskGoals.length})
            </h4>
            {briefing.atRiskGoals.length === 0 ? (
              <p className="rounded-xl border border-zinc-200 p-3 text-xs text-zinc-500 dark:border-zinc-800">
                Chưa phát hiện mục tiêu nào có nguy cơ chậm tiến độ.
              </p>
            ) : (
              <div className="space-y-2">
                {briefing.atRiskGoals.map((risk) => (
                  <button
                    key={risk.id}
                    type="button"
                    onClick={() => navigateAndClose(risk.module)}
                    className="block w-full rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-left transition hover:bg-amber-500/10"
                  >
                    <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                      {risk.title}
                    </div>
                    <div className="mt-0.5 text-xs text-zinc-600 dark:text-zinc-400">
                      {risk.reason}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Upcoming Deadlines */}
          <section className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-zinc-500 uppercase">
              <CalendarClock className="h-3.5 w-3.5" />
              Deadline sắp tới ({briefing.upcomingDeadlines.length})
            </h4>
            {briefing.upcomingDeadlines.length === 0 ? (
              <p className="rounded-xl border border-zinc-200 p-3 text-xs text-zinc-500 dark:border-zinc-800">
                Không có deadline nào trong 7 ngày tới.
              </p>
            ) : (
              <div className="space-y-1.5">
                {briefing.upcomingDeadlines.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateAndClose(item.module)}
                    className="flex w-full items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-left text-xs hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-zinc-500">{item.meta}</div>
                    </div>
                    <span className="font-mono-num shrink-0 text-[11px] text-zinc-500">
                      {formatShortDateTime(item.deadline)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Weekly Review */}
          <section className="space-y-2">
            <h4 className="text-xs font-semibold tracking-wide text-zinc-500 uppercase">
              Weekly Review
            </h4>
            <div className="rounded-xl border border-zinc-200 p-3.5 dark:border-zinc-800">
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-900">
                  <div className="font-mono-num text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {briefing.weeklyReview.tasksCompleted7d}
                  </div>
                  <div className="text-[10px] text-zinc-500">Task 7 ngày</div>
                </div>
                <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-900">
                  <div className="font-mono-num text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {briefing.weeklyReview.ieltsMinutes7d}m
                  </div>
                  <div className="text-[10px] text-zinc-500">Luyện IELTS</div>
                </div>
                <div className="rounded-lg bg-zinc-50 p-2 dark:bg-zinc-900">
                  <div className="font-mono-num text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {briefing.weeklyReview.habitCheckins7d}
                  </div>
                  <div className="text-[10px] text-zinc-500">Check-in</div>
                </div>
              </div>
              <ul className="mt-3 space-y-1 text-xs text-zinc-600 dark:text-zinc-400">
                {briefing.weeklyReview.highlights.map((h, i) => (
                  <li key={i}>• {h}</li>
                ))}
              </ul>
            </div>
          </section>
        </div>
      </aside>
    </div>
  )
}

