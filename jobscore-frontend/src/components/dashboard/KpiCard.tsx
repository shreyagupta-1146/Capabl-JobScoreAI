import { TrendingUp } from 'lucide-react'
import { cn } from '@/lib/cn'

interface Props {
  title: string
  value: string | number
  sub: string
  trend?: number
  colorClass?: string
}

export function KpiCard({ title, value, sub, trend, colorClass = 'text-accent' }: Props) {
  return (
    <div className="glass-card p-5">
      <p className="text-xs font-body font-medium text-text-muted uppercase tracking-wider mb-3">{title}</p>
      <p className={cn('font-display font-bold text-3xl', colorClass)}>{value}</p>
      <div className="flex items-center gap-2 mt-2">
        <p className="text-xs font-body text-text-muted">{sub}</p>
        {trend != null && (
          <span className={cn('flex items-center gap-0.5 text-xs font-body font-medium', trend >= 0 ? 'text-accent' : 'text-danger')}>
            <TrendingUp className="w-3 h-3" />
            {trend > 0 ? '+' : ''}{trend}%
          </span>
        )}
      </div>
    </div>
  )
}
