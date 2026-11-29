import type { OSDataSnapshot } from '../../types/os'
import { ruleBasedDanielProvider } from './ruleEngine'
import type { AssistantProvider, DanielBriefing } from './types'

/**
 * Gemini API integration adapter scaffold.
 * Designed so a future backend proxy or user-supplied API key can enrich
 * Daniel's rule-based telemetry with natural-language synthesis without
 * changing UI components.
 */
export class GeminiAssistantProvider implements AssistantProvider {
  readonly id = 'gemini' as const
  readonly label = 'Gemini API Adapter (Fallback -> Rule Engine)'
  private readonly apiKey?: string

  constructor(apiKey?: string) {
    this.apiKey = apiKey
  }

  buildPromptContext(snapshot: OSDataSnapshot): string {
    return JSON.stringify({
      owner: snapshot.settings.ownerName,
      openTasksCount: snapshot.tasks.filter((t) => t.status !== 'done').length,
      upcomingExams: snapshot.exams.map((e) => ({ title: e.title, dateTime: e.dateTime })),
      ieltsGoals: snapshot.ieltsGoals,
      recentIeltsLogsCount: snapshot.ieltsLogs.length,
    })
  }

  async generateBriefing(snapshot: OSDataSnapshot, now: Date = new Date()): Promise<DanielBriefing> {
    if (!this.apiKey) {
      // MVP runs offline without API key; transparently fall back to rule-based engine.
      const fallback = await ruleBasedDanielProvider.generateBriefing(snapshot, now)
      return {
        ...fallback,
        providerLabel: 'Rule Engine (Gemini chưa cấu hình API key)',
      }
    }
    // Future Gemini API call site using buildPromptContext(snapshot)
    return ruleBasedDanielProvider.generateBriefing(snapshot, now)
  }
}

