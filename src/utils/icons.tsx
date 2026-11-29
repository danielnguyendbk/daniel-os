import {
  BookOpen,
  Code2,
  Database,
  FileText,
  Folder,
  GitBranch,
  Globe,
  GraduationCap,
  Link2,
  Sparkles,
  Terminal,
  Video,
  type LucideIcon,
} from 'lucide-react'
import type { ResourceIconKey } from '../types/os'

export const RESOURCE_ICON_MAP: Record<ResourceIconKey, { label: string; Icon: LucideIcon }> = {
  'file-text': { label: 'Tài liệu', Icon: FileText },
  book: { label: 'Sách / Notes', Icon: BookOpen },
  code: { label: 'Code', Icon: Code2 },
  github: { label: 'GitHub', Icon: GitBranch },
  globe: { label: 'Website', Icon: Globe },
  video: { label: 'Video', Icon: Video },
  database: { label: 'Dataset', Icon: Database },
  'graduation-cap': { label: 'Học thuật', Icon: GraduationCap },
  sparkles: { label: 'AI / Prompt', Icon: Sparkles },
  folder: { label: 'Thư mục', Icon: Folder },
  link: { label: 'Liên kết', Icon: Link2 },
  terminal: { label: 'CLI / Tool', Icon: Terminal },
}

export function ResourceIcon({
  icon,
  className = 'h-4 w-4',
}: {
  icon: ResourceIconKey
  className?: string
}) {
  const entry = RESOURCE_ICON_MAP[icon] ?? RESOURCE_ICON_MAP.link
  const IconComp = entry.Icon
  return <IconComp className={className} />
}
