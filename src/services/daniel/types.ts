import type { ModuleId, OSDataSnapshot, TaskItem } from '../../types/os'

export interface NextActionRecommendation {
  title: string
  subtitle: string
  reason: string
  module: ModuleId
  taskId?: string
  resourceIds: string[]
  urgency: 'critical' | 'high' | 'normal' | 'idle'
}

export interface UpcomingDeadlineItem {
  id: string
  kind: 'task' | 'exam' | 'assignment' | 'research' | 'career'
  title: string
  deadline: string
  hoursLeft: number
  module: ModuleId
  meta?: string
  resourceIds: string[]
}

export interface AtRiskItem {
  id: string
  title: string
  reason: string
  severity: 'high' | 'medium'
  module: ModuleId
}

export interface WeeklyReviewSummary {
  tasksCompleted7d: number
  tasksTotalActive: number
  completionRatePercent: number
  ieltsMinutes7d: number
  ieltsSessions7d: number
  habitCheckins7d: number
  highlights: string[]
}

export interface DanielBriefing {
  generatedAt: string
  providerLabel: string
  todaysMission: string
  nextBestAction: NextActionRecommendation
  overdueTasks: TaskItem[]
  dueTodayTasks: TaskItem[]
  upcomingDeadlines: UpcomingDeadlineItem[]
  dailyBriefing: string[]
  weeklyReview: WeeklyReviewSummary
  atRiskGoals: AtRiskItem[]
}

/**
 * AssistantProvider abstraction allows swapping RuleBasedDanielProvider
 * for GeminiAssistantProvider without changing any UI component.
 */
export interface AssistantProvider {
  readonly id: 'rule-based' | 'gemini'
  readonly label: string
  generateBriefing(snapshot: OSDataSnapshot, now?: Date): Promise<DanielBriefing>
}

