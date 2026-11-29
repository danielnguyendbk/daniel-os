import { IELTS_SKILL_META } from '../../repositories/defaults'
import type { OSDataSnapshot, TaskItem, TaskPriority } from '../../types/os'
import {
  daysUntil,
  getLastNDaysKeys,
  isDueToday,
  isOverdue,
  parseDateSafe,
} from '../../utils/date'
import type {
  AssistantProvider,
  AtRiskItem,
  DanielBriefing,
  NextActionRecommendation,
  UpcomingDeadlineItem,
} from './types'

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  P0: 100,
  P1: 70,
  P2: 40,
  P3: 20,
}

function scoreTask(task: TaskItem, nowMs: number): number {
  let score = PRIORITY_WEIGHT[task.priority]
  if (task.status === 'in_progress') score += 20
  const deadline = parseDateSafe(task.deadline)
  if (deadline) {
    const hoursLeft = (deadline.getTime() - nowMs) / (1000 * 3600)
    if (hoursLeft < 0) score += 120 // overdue
    else if (hoursLeft <= 24) score += 80
    else if (hoursLeft <= 72) score += 45
    else if (hoursLeft <= 168) score += 20
  }
  return score
}

export class RuleBasedDanielProvider implements AssistantProvider {
  readonly id = 'rule-based' as const
  readonly label = 'Daniel Rule Engine v1 (Offline)'

  async generateBriefing(snapshot: OSDataSnapshot, now: Date = new Date()): Promise<DanielBriefing> {
    const nowMs = now.getTime()
    const openTasks = snapshot.tasks.filter((t) => t.status !== 'done')

    const overdueTasks = openTasks
      .filter((t) => isOverdue(t.deadline, nowMs))
      .sort((a, b) => (a.deadline ?? '').localeCompare(b.deadline ?? ''))

    const dueTodayTasks = openTasks
      .filter((t) => isDueToday(t.deadline, now) && !isOverdue(t.deadline, nowMs))
      .sort((a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority])

    // Collect upcoming deadlines across all modules within next 7 days (168h)
    const upcomingDeadlines: UpcomingDeadlineItem[] = []

    for (const t of openTasks) {
      const d = parseDateSafe(t.deadline)
      if (!d) continue
      const hoursLeft = (d.getTime() - nowMs) / 3600000
      if (hoursLeft >= 0 && hoursLeft <= 168) {
        upcomingDeadlines.push({
          id: `task_${t.id}`,
          kind: 'task',
          title: t.title,
          deadline: t.deadline!,
          hoursLeft,
          module: 'tasks',
          meta: `${t.priority} · ${t.category}`,
          resourceIds: t.resourceIds,
        })
      }
    }

    for (const ex of snapshot.exams) {
      const d = parseDateSafe(ex.dateTime)
      if (!d) continue
      const hoursLeft = (d.getTime() - nowMs) / 3600000
      if (hoursLeft >= 0 && hoursLeft <= 1440) {
        const course = snapshot.courses.find((c) => c.id === ex.courseId)
        upcomingDeadlines.push({
          id: `exam_${ex.id}`,
          kind: 'exam',
          title: ex.title,
          deadline: ex.dateTime,
          hoursLeft,
          module: 'university',
          meta: course ? `${course.code} · ${ex.room || 'Lịch thi'}` : ex.room || 'Lịch thi',
          resourceIds: ex.resourceIds,
        })
      }
    }

    for (const asn of snapshot.assignments) {
      if (asn.status === 'done') continue
      const d = parseDateSafe(asn.deadline)
      if (!d) continue
      const hoursLeft = (d.getTime() - nowMs) / 3600000
      if (hoursLeft >= 0 && hoursLeft <= 168) {
        const course = snapshot.courses.find((c) => c.id === asn.courseId)
        upcomingDeadlines.push({
          id: `asn_${asn.id}`,
          kind: 'assignment',
          title: asn.title,
          deadline: asn.deadline,
          hoursLeft,
          module: 'university',
          meta: course ? `${course.code} · Bài tập` : 'Bài tập ĐH',
          resourceIds: asn.resourceIds,
        })
      }
    }

    for (const rp of snapshot.researchProjects) {
      if (rp.stage === 'Submitted' || !rp.deadline) continue
      const d = parseDateSafe(rp.deadline)
      if (!d) continue
      const hoursLeft = (d.getTime() - nowMs) / 3600000
      if (hoursLeft >= 0 && hoursLeft <= 168) {
        upcomingDeadlines.push({
          id: `res_${rp.id}`,
          kind: 'research',
          title: rp.title,
          deadline: rp.deadline,
          hoursLeft,
          module: 'research',
          meta: `Research · ${rp.stage}`,
          resourceIds: rp.resourceIds,
        })
      }
    }

    for (const app of snapshot.applications) {
      const target = app.interviewDate || app.deadline
      if (!target || app.stage === 'Offer' || app.stage === 'Rejected') continue
      const d = parseDateSafe(target)
      if (!d) continue
      const hoursLeft = (d.getTime() - nowMs) / 3600000
      if (hoursLeft >= 0 && hoursLeft <= 168) {
        upcomingDeadlines.push({
          id: `app_${app.id}`,
          kind: 'career',
          title: `${app.company} — ${app.role}`,
          deadline: target,
          hoursLeft,
          module: 'career',
          meta: app.interviewDate ? 'Phỏng vấn' : `Career · ${app.stage}`,
          resourceIds: app.resourceId ? [app.resourceId] : [],
        })
      }
    }

    upcomingDeadlines.sort((a, b) => a.hoursLeft - b.hoursLeft)

    // Determine Next Best Action purely from real user data
    let nextBestAction: NextActionRecommendation
    const topTask = [...openTasks].sort((a, b) => scoreTask(b, nowMs) - scoreTask(a, nowMs))[0]
    const nearestExam = upcomingDeadlines.find((u) => u.kind === 'exam')
    const urgentAssignment = upcomingDeadlines.find((u) => u.kind === 'assignment' && u.hoursLeft <= 48)

    if (overdueTasks.length > 0) {
      const firstOverdue = overdueTasks[0]
      nextBestAction = {
        title: `Xử lý task quá hạn: ${firstOverdue.title}`,
        subtitle: `${firstOverdue.category} · Độ ưu tiên ${firstOverdue.priority}`,
        reason: `Bạn đang có ${overdueTasks.length} task quá hạn cần giải quyết trước khi nhận việc mới.`,
        module: 'tasks',
        taskId: firstOverdue.id,
        resourceIds: firstOverdue.resourceIds,
        urgency: 'critical',
      }
    } else if (urgentAssignment) {
      nextBestAction = {
        title: `Hoàn thiện bài tập: ${urgentAssignment.title}`,
        subtitle: urgentAssignment.meta ?? 'University Hub',
        reason: `Còn khoảng ${Math.max(1, Math.round(urgentAssignment.hoursLeft))} giờ tới hạn nộp.`,
        module: 'university',
        resourceIds: urgentAssignment.resourceIds,
        urgency: 'critical',
      }
    } else if (topTask) {
      nextBestAction = {
        title: topTask.title,
        subtitle: `${topTask.category} · ${topTask.priority}${topTask.estimatedMinutes ? ` · ~${topTask.estimatedMinutes} phút` : ''}`,
        reason: isDueToday(topTask.deadline, now)
          ? 'Có deadline ngay trong hôm nay và mức độ ưu tiên cao nhất.'
          : 'Task đang mở có điểm ưu tiên và độ khẩn cấp cao nhất hiện tại.',
        module: 'tasks',
        taskId: topTask.id,
        resourceIds: topTask.resourceIds,
        urgency: topTask.priority === 'P0' || isDueToday(topTask.deadline, now) ? 'high' : 'normal',
      }
    } else if (nearestExam) {
      const days = Math.max(0, Math.ceil(nearestExam.hoursLeft / 24))
      nextBestAction = {
        title: `Ôn thi: ${nearestExam.title}`,
        subtitle: nearestExam.meta ?? 'University Hub',
        reason: `Kỳ thi gần nhất sẽ diễn ra trong ${days} ngày nữa.`,
        module: 'university',
        resourceIds: nearestExam.resourceIds,
        urgency: days <= 5 ? 'high' : 'normal',
      }
    } else {
      nextBestAction = {
        title: 'Chưa có công việc nào đang mở',
        subtitle: 'Hãy tạo task đầu tiên hoặc thêm lịch thi để Daniel điều phối.',
        reason: 'Hệ thống chỉ phân tích dựa trên dữ liệu thực tế bạn nhập vào.',
        module: 'tasks',
        resourceIds: [],
        urgency: 'idle',
      }
    }

    // Today's Mission
    let todaysMission = 'Thiết lập mục tiêu và thêm công việc đầu tiên cho ngày hôm nay.'
    if (overdueTasks.length > 0 || dueTodayTasks.length > 0) {
      const focusCount = overdueTasks.length + dueTodayTasks.length
      const examHint = nearestExam
        ? ` và giữ nhịp ôn ${nearestExam.title} (còn ${Math.ceil(nearestExam.hoursLeft / 24)} ngày)`
        : ''
      todaysMission = `Giải quyết dứt điểm ${focusCount} đầu việc trọng tâm hôm nay${examHint}.`
    } else if (openTasks.length > 0) {
      todaysMission = `Tiến hành "${openTasks[0].title}" và duy trì nhịp học đều đặn.`
    } else if (nearestExam) {
      todaysMission = `Chuẩn bị cho ${nearestExam.title} còn ${Math.ceil(nearestExam.hoursLeft / 24)} ngày.`
    }

    // At-risk Goals analysis
    const atRiskGoals: AtRiskItem[] = []

    for (const task of overdueTasks) {
      if (task.priority === 'P0' || task.priority === 'P1') {
        atRiskGoals.push({
          id: `risk_task_${task.id}`,
          title: task.title,
          reason: `Task mức ${task.priority} đã quá hạn.`,
          severity: 'high',
          module: 'tasks',
        })
      }
    }

    for (const exam of snapshot.exams) {
      const dLeft = daysUntil(exam.dateTime, nowMs)
      if (dLeft !== null && dLeft >= 0 && dLeft <= 14) {
        const pendingCourseWork =
          snapshot.assignments.filter((a) => a.courseId === exam.courseId && a.status !== 'done').length +
          openTasks.filter((t) => t.courseId === exam.courseId).length
        if (pendingCourseWork > 0) {
          atRiskGoals.push({
            id: `risk_exam_${exam.id}`,
            title: exam.title,
            reason: `Còn ${dLeft} ngày tới kỳ thi nhưng còn ${pendingCourseWork} bài tập/task môn học chưa hoàn thành.`,
            severity: dLeft <= 5 ? 'high' : 'medium',
            module: 'university',
          })
        }
      }
    }

    const last7Keys = new Set(getLastNDaysKeys(7, now))
    const logs7d = snapshot.ieltsLogs.filter((l) => last7Keys.has(l.date))
    if (snapshot.ieltsLogs.length > 0) {
      for (const goal of snapshot.ieltsGoals) {
        if (goal.currentBand !== null && goal.currentBand < goal.targetBand) {
          const hasRecentSkillLog = logs7d.some((l) => l.skill === goal.skill)
          if (!hasRecentSkillLog) {
            atRiskGoals.push({
              id: `risk_ielts_${goal.skill}`,
              title: `IELTS ${IELTS_SKILL_META[goal.skill].label}`,
              reason: `Band hiện tại ${goal.currentBand} / mục tiêu ${goal.targetBand}, nhưng 7 ngày qua chưa có buổi luyện nào.`,
              severity: 'medium',
              module: 'ielts',
            })
          }
        }
      }
    }

    // Weekly Review metrics
    const tasksCompleted7d = snapshot.tasks.filter((t) => {
      if (t.status !== 'done' || !t.completedAt) return false
      const d = parseDateSafe(t.completedAt)
      if (!d) return false
      return nowMs - d.getTime() <= 7 * 86400 * 1000
    }).length

    const totalTasksCount = snapshot.tasks.length
    const totalDoneCount = snapshot.tasks.filter((t) => t.status === 'done').length
    const completionRatePercent =
      totalTasksCount > 0 ? Math.round((totalDoneCount / totalTasksCount) * 100) : 0

    const ieltsMinutes7d = logs7d.reduce((acc, item) => acc + (item.durationMinutes || 0), 0)
    const habitCheckins7d = snapshot.habits.reduce((acc, habit) => {
      return acc + habit.completedDates.filter((d) => last7Keys.has(d)).length
    }, 0)

    const highlights: string[] = []
    if (totalTasksCount === 0 && snapshot.ieltsLogs.length === 0 && snapshot.exams.length === 0) {
      highlights.push('Chưa có dữ liệu hoạt động trong 7 ngày qua.')
    } else {
      highlights.push(`Hoàn thành ${tasksCompleted7d} task trong 7 ngày gần nhất (tỷ lệ tổng: ${completionRatePercent}%).`)
      if (logs7d.length > 0) {
        highlights.push(`IELTS: ${logs7d.length} buổi luyện (${ieltsMinutes7d} phút) trong tuần.`)
      }
      if (snapshot.habits.length > 0) {
        highlights.push(`Thói quen: ${habitCheckins7d} lượt check-in trong 7 ngày.`)
      }
      if (snapshot.aiRoadmap.length > 0) {
        const doneAi = snapshot.aiRoadmap.filter((x) => x.completed).length
        highlights.push(`AI Roadmap: ${doneAi}/${snapshot.aiRoadmap.length} chủ đề đã hoàn thành.`)
      }
    }

    // Daily Briefing bullets
    const dailyBriefing: string[] = []
    if (
      snapshot.tasks.length === 0 &&
      snapshot.exams.length === 0 &&
      snapshot.resources.length === 0
    ) {
      dailyBriefing.push('Workspace đang trống. Hãy thêm task, lịch thi hoặc tài nguyên để Daniel tổng hợp lịch trình.')
    } else {
      dailyBriefing.push(
        `Hiện có ${openTasks.length} task đang mở (${overdueTasks.length} quá hạn, ${dueTodayTasks.length} hạn hôm nay).`,
      )
      if (nearestExam) {
        dailyBriefing.push(
          `Kỳ thi gần nhất: ${nearestExam.title} (còn ${Math.max(0, Math.ceil(nearestExam.hoursLeft / 24))} ngày).`,
        )
      }
      if (atRiskGoals.length > 0) {
        dailyBriefing.push(`Cảnh báo: ${atRiskGoals.length} mục tiêu có nguy cơ chậm tiến độ cần chú ý.`)
      } else if (openTasks.length > 0) {
        dailyBriefing.push('Tiến độ hiện tại ổn định, chưa ghi nhận mục tiêu nào bị chậm nghiêm trọng.')
      }
      if (snapshot.resources.filter((r) => r.pinned).length > 0) {
        dailyBriefing.push(
          `Có ${snapshot.resources.filter((r) => r.pinned).length} tài nguyên đang ghim sẵn sàng truy cập nhanh.`,
        )
      }
    }

    return {
      generatedAt: now.toISOString(),
      providerLabel: this.label,
      todaysMission,
      nextBestAction,
      overdueTasks,
      dueTodayTasks,
      upcomingDeadlines,
      dailyBriefing,
      weeklyReview: {
        tasksCompleted7d,
        tasksTotalActive: openTasks.length,
        completionRatePercent,
        ieltsMinutes7d,
        ieltsSessions7d: logs7d.length,
        habitCheckins7d,
        highlights,
      },
      atRiskGoals,
    }
  }
}

export const ruleBasedDanielProvider = new RuleBasedDanielProvider()

