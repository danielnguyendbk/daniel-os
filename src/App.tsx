import { AlarmOverlays } from './components/alarm/AlarmOverlays'
import { CommandPalette } from './components/common/CommandPalette'
import { DanielAssistantDrawer } from './components/common/DanielAssistantDrawer'
import { ResourceLinkerModal } from './components/common/ResourceLinkerModal'
import { OSShell } from './components/layout/OSShell'
import { PomodoroOverlays } from './components/pomodoro/PomodoroOverlays'
import { OSProvider, useOS } from './context/OSContext'
import { AiEngineerHub } from './modules/AiEngineerHub'
import { AlarmModule } from './modules/AlarmModule'
import { AnalyticsModule } from './modules/AnalyticsModule'
import { CareerHub } from './modules/CareerHub'
import { CommandCenter } from './modules/CommandCenter'
import { FinanceModule } from './modules/FinanceModule'
import { HealthHabits } from './modules/HealthHabits'
import { IeltsHub } from './modules/IeltsHub'
import { KnowledgeVault } from './modules/KnowledgeVault'
import { ResearchLab } from './modules/ResearchLab'
import { SettingsModule } from './modules/SettingsModule'
import { TaskManager } from './modules/TaskManager'
import { UniversityHub } from './modules/UniversityHub'

function ActiveModuleView() {
  const { activeModule, isLoaded } = useOS()

  if (!isLoaded) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-xs text-zinc-500">
        Đang khởi động DANIEL OS...
      </div>
    )
  }

  switch (activeModule) {
    case 'command':
      return <CommandCenter />
    case 'tasks':
      return <TaskManager />
    case 'ielts':
      return <IeltsHub />
    case 'university':
      return <UniversityHub />
    case 'vault':
      return <KnowledgeVault />
    case 'ai-engineer':
      return <AiEngineerHub />
    case 'research':
      return <ResearchLab />
    case 'career':
      return <CareerHub />
    case 'health':
      return <HealthHabits />
    case 'alarm':
      return <AlarmModule />
    case 'finance':
      return <FinanceModule />
    case 'analytics':
      return <AnalyticsModule />
    case 'settings':
      return <SettingsModule />
  }
}

export function App() {
  return (
    <OSProvider>
      <OSShell>
        <ActiveModuleView />
      </OSShell>
      <CommandPalette />
      <DanielAssistantDrawer />
      <ResourceLinkerModal />
      <AlarmOverlays />
      <PomodoroOverlays />
    </OSProvider>
  )
}

export default App
