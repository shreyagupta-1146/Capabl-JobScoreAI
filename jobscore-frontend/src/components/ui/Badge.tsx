import { cn } from '@/lib/cn'
import type { ScoreBand, JobSource } from '@/types/domain'

type BadgeVariant = 'band' | 'source' | 'status' | 'default'

interface Props {
  children: React.ReactNode
  variant?: BadgeVariant
  band?: ScoreBand
  source?: JobSource
  className?: string
}

const sourceBg: Record<JobSource, string> = {
  LinkedIn: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  Indeed: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  Greenhouse: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  Lever: 'bg-orange-500/10 text-orange-400 border-orange-500/20',
  Generic: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
}

const bandBg: Record<ScoreBand, string> = {
  'worth-applying': 'bg-accent/10 text-accent border-accent/20',
  caution: 'bg-warn/10 text-warn border-warn/20',
  danger: 'bg-danger/10 text-danger border-danger/20',
}

export function Badge({ children, variant = 'default', band, source, className }: Props) {
  const base = 'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-body font-medium border'

  let colorClass = 'bg-bg-elevated text-text-muted border-border-subtle'
  if (variant === 'band' && band) colorClass = bandBg[band]
  if (variant === 'source' && source) colorClass = sourceBg[source]

  return <span className={cn(base, colorClass, className)}>{children}</span>
}
