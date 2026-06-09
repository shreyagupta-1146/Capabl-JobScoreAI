import { Clock, Users, Activity, UserCheck, Timer, FileText } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { QuickStat } from '@/types/domain'

const ICONS: Record<string, React.ElementType> = {
  clock: Clock,
  users: Users,
  activity: Activity,
  'user-check': UserCheck,
  timer: Timer,
  'file-text': FileText,
}

const TONE_DOT: Record<string, string> = {
  positive: 'bg-accent',
  warn: 'bg-warn',
  danger: 'bg-danger',
  neutral: 'bg-text-muted',
}

const TONE_VAL: Record<string, string> = {
  positive: 'text-accent',
  warn: 'text-warn',
  danger: 'text-danger',
  neutral: 'text-text-primary',
}

export function StatCard({ stat }: { stat: QuickStat }) {
  const Icon = ICONS[stat.icon] ?? Clock

  return (
    <div className="glass-card p-5 hover:-translate-y-0.5 transition-transform duration-200">
      <div className="flex items-start justify-between mb-3">
        <div className="w-9 h-9 rounded-lg bg-bg-elevated border border-border-subtle flex items-center justify-center">
          <Icon className="w-4 h-4 text-text-muted" />
        </div>
        <span className={cn('w-2 h-2 rounded-full mt-1 animate-pulse-dot', TONE_DOT[stat.tone])} />
      </div>
      <p className={cn('font-display font-bold text-2xl leading-none mb-1', TONE_VAL[stat.tone])}>
        {stat.value}
      </p>
      <p className="text-sm font-body font-medium text-text-primary">{stat.label}</p>
      <p className="text-xs font-body text-text-muted mt-0.5">{stat.sub}</p>
    </div>
  )
}
