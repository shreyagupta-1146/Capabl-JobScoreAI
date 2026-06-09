import { AlertOctagon, CheckCircle2, AlertTriangle } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { ScoreBand } from '@/types/domain'

interface Props {
  band: ScoreBand
  verdict: string
  redFlags: string[]
}

const BAND_CONFIG = {
  danger: {
    icon: AlertOctagon,
    color: 'text-danger',
    bg: 'bg-danger/8 border-danger/20',
    label: 'Our Recommendation: Skip This Role',
  },
  caution: {
    icon: AlertTriangle,
    color: 'text-warn',
    bg: 'bg-warn/8 border-warn/20',
    label: 'Our Recommendation: Proceed with Caution',
  },
  'worth-applying': {
    icon: CheckCircle2,
    color: 'text-accent',
    bg: 'bg-accent/8 border-accent/20',
    label: 'Our Recommendation: Strong Apply',
  },
}

export function Recommendation({ band, verdict, redFlags }: Props) {
  const cfg = BAND_CONFIG[band]
  const Icon = cfg.icon

  return (
    <div className={cn('rounded-2xl border p-6 space-y-4', cfg.bg)}>
      <div className="flex items-center gap-3">
        <Icon className={cn('w-5 h-5', cfg.color)} />
        <h3 className={cn('font-display font-semibold text-base', cfg.color)}>{cfg.label}</h3>
      </div>
      <p className="text-sm font-body text-text-muted leading-relaxed">{verdict}</p>

      {redFlags.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-body font-semibold text-text-muted uppercase tracking-wider">Critical Red Flags</p>
          <ul className="space-y-2">
            {redFlags.map((flag, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm font-body text-text-primary">
                <span className={cn('w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 text-xs font-semibold', cfg.color, 'bg-current/10')}>
                  {i + 1}
                </span>
                {flag}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
