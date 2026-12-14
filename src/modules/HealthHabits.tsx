import React, { useState } from 'react'
import { Activity, Check, Plus, Trash2 } from 'lucide-react'
import { PomodoroPanel } from '../components/pomodoro/PomodoroPanel'
import { EmptyState, PageHeader, Surface } from '../components/ui/Primitives'
import { useOS } from '../context/OSContext'
import { getLastNDaysKeys, toLocalDateKey } from '../utils/date'

export function HealthHabits() {
  const {
    snapshot,
    addHabit,
    toggleHabitDate,
    deleteHabit,
    addHealthLog,
    deleteHealthLog,
  } = useOS()

  const [habitName, setHabitName] = useState('')
  const [habitTarget, setHabitTarget] = useState('5')

  const [logDate, setLogDate] = useState(() => toLocalDateKey())
  const [sleepHours, setSleepHours] = useState('7.5')
  const [workoutMinutes, setWorkoutMinutes] = useState('40')
  const [workoutType, setWorkoutType] = useState('')

  const last7Days = getLastNDaysKeys(7)

  const handleAddHabit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!habitName.trim()) return
    addHabit(habitName.trim(), Number(habitTarget) || 5)
    setHabitName('')
  }

  const handleAddHealthLog = (e: React.FormEvent) => {
    e.preventDefault()
    addHealthLog({
      date: logDate,
      sleepHours: sleepHours ? Number(sleepHours) : undefined,
      workoutMinutes: workoutMinutes ? Number(workoutMinutes) : undefined,
      workoutType: workoutType.trim() || undefined,
    })
    setWorkoutType('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Health & Habits"
        subtitle="Pomodoro bảo vệ lưng, thói quen hằng ngày, tập luyện và giấc ngủ."
      />

      <PomodoroPanel />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Habits */}
        <div className="min-w-0 space-y-4 lg:col-span-7">
          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Thêm thói quen theo dõi</h2>
            <form onSubmit={handleAddHabit} className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
              <input
                type="text"
                required
                value={habitName}
                onChange={(e) => setHabitName(e.target.value)}
                placeholder="Tên thói quen (ví dụ: Đọc paper 30p, Chạy bộ)..."
                className="min-w-0 w-full flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950 sm:min-w-[200px]"
              />
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={1}
                  max={7}
                  value={habitTarget}
                  onChange={(e) => setHabitTarget(e.target.value)}
                  className="w-20 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                  title="Mục tiêu ngày/tuần"
                />
                <button
                  type="submit"
                  className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950 sm:flex-initial"
                >
                  <Plus className="h-3.5 w-3.5" /> Thêm
                </button>
              </div>
            </form>
          </Surface>

          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Lưới 7 ngày gần nhất</h2>
            {snapshot.habits.length === 0 ? (
              <EmptyState
                icon={<Activity className="h-5 w-5" />}
                title="Chưa có thói quen nào"
                description="Tạo thói quen để check-in mỗi ngày và đo độ nhất quán trong tuần."
              />
            ) : (
              <div className="space-y-3">
                {snapshot.habits.map((habit) => {
                  const weekDone = last7Days.filter((d) =>
                    habit.completedDates.includes(d),
                  ).length
                  return (
                    <div
                      key={habit.id}
                      className="rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
                    >
                      <div className="mb-2 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-semibold">{habit.name}</span>
                          <span className="font-mono-num ml-2 text-[11px] text-zinc-500">
                            {weekDone}/{habit.targetPerWeek} ngày tuần này
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => deleteHabit(habit.id)}
                          className="rounded p-1 text-zinc-400 hover:text-red-500"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <div className="grid grid-cols-7 gap-1.5">
                        {last7Days.map((dKey) => {
                          const done = habit.completedDates.includes(dKey)
                          return (
                            <button
                              key={dKey}
                              type="button"
                              onClick={() => toggleHabitDate(habit.id, dKey)}
                              className={`flex flex-col items-center rounded-md border py-1.5 text-[10px] transition ${
                                done
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                  : 'border-zinc-200 text-zinc-500 hover:bg-zinc-50 dark:border-zinc-800 dark:hover:bg-zinc-900'
                              }`}
                            >
                              <span className="font-mono-num">{dKey.slice(5)}</span>
                              <span className="mt-0.5">
                                {done ? <Check className="h-3 w-3" /> : '—'}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </Surface>
        </div>

        {/* Sleep & Workout */}
        <div className="min-w-0 space-y-4 lg:col-span-5">
          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Ghi nhận Giấc ngủ & Tập luyện</h2>
            <form onSubmit={handleAddHealthLog} className="space-y-2.5">
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  type="date"
                  value={logDate}
                  onChange={(e) => setLogDate(e.target.value)}
                  className="rounded-lg border border-zinc-200 bg-white px-2 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  step="0.5"
                  value={sleepHours}
                  onChange={(e) => setSleepHours(e.target.value)}
                  placeholder="Giờ ngủ"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <input
                  type="number"
                  value={workoutMinutes}
                  onChange={(e) => setWorkoutMinutes(e.target.value)}
                  placeholder="Tập (phút)"
                  className="rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={workoutType}
                  onChange={(e) => setWorkoutType(e.target.value)}
                  placeholder="Loại hình tập (Gym, Chạy bộ, Calisthenics...)"
                  className="flex-1 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs dark:border-zinc-800 dark:bg-zinc-950"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-950"
                >
                  Lưu
                </button>
              </div>
            </form>
          </Surface>

          <Surface className="p-4">
            <h2 className="mb-3 text-sm font-semibold">Lịch sử ({snapshot.healthLogs.length})</h2>
            {snapshot.healthLogs.length === 0 ? (
              <p className="text-xs text-zinc-500">Chưa có bản ghi sức khỏe nào.</p>
            ) : (
              <div className="space-y-2">
                {snapshot.healthLogs.map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between rounded-lg border border-zinc-200 px-3 py-2 text-xs dark:border-zinc-800"
                  >
                    <div>
                      <span className="font-mono-num font-medium">{l.date}</span>
                      <span className="ml-2 text-zinc-500">
                        Ngủ: {l.sleepHours ?? '—'}h · Tập: {l.workoutMinutes ?? 0}m{' '}
                        {l.workoutType ? `(${l.workoutType})` : ''}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteHealthLog(l.id)}
                      className="text-zinc-400 hover:text-red-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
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

