# DANIEL OS — Personal Life Operating System

> **Your life. One system.**

A minimal, high-density personal operating system for AI Engineering students — combining task orchestration, exam countdowns, IELTS preparation, research tracking, career pipeline, habits, personal finance, analytics, and a universal resource vault.

## Core Modules

- **Command Center**: Today's Mission, Next Best Action, live exam countdowns, pinned resources, and at-risk goal alerts.
- **Task Manager**: Full CRUD, subtasks, priority (`P0–P3`), recurring schedules (`daily/weekly/monthly`), List / Kanban / Calendar views, and direct resource links.
- **IELTS Hub**: Writing Task 1 & 2, Reading, Listening, Speaking band tracking, practice logs, prompt templates, and Google Docs linking.
- **University Hub**: Courses, assignments, study materials, and real-time exam countdowns.
- **Knowledge Vault (Universal Resource Manager)**: Store and tag external URLs (Google Docs, Notion, GitHub, PDFs, websites) with custom Lucide icons, pin to dashboard, and link across tasks and courses.
- **Modular Growth & Life Hubs**: AI Engineer Hub, Research Lab, Career Hub, Health & Habits, Finance, and Analytics.
- **Daniel Assistant**: Offline rule-based telemetry engine (`RuleBasedDanielProvider`) with a clean `AssistantProvider` abstraction ready for Gemini API integration.

## Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Lucide Icons
- **Persistence**: `OSRepository` abstraction (`IndexedDbOSRepository` + `localStorage` mirror), JSON Export/Import (Merge & Replace), ready to swap for Supabase.
- **Shortcuts**: `Ctrl + K` / `Cmd + K` Command Palette, collapsible sidebar, Dark Mode default + Light Mode toggle.

## Local Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
```
