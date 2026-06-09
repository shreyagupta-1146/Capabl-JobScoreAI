import { motion } from 'framer-motion'
import { AlertOctagon, AlertTriangle, CheckCircle2 } from 'lucide-react'
import { ScoreGauge } from './ScoreGauge'
import { getBandLabel, getBandClass } from '@/lib/scoreBand'
import { Badge } from '@/components/ui/Badge'
import { cn } from '@/lib/cn'
import type { ScoreResult } from '@/types/domain'

export function ScoreHeader({ result }: { result: ScoreResult }) {
  const { score, band, verdict, summary } = result

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="glass-card p-8"
    >
      <div className="flex flex-col lg:flex-row items-center lg:items-start gap-8">
        {/* Gauge */}
        <div className="flex-shrink-0 flex flex-col items-center gap-4">
          <ScoreGauge score={score} band={band} size={180} />
          <Badge variant="band" band={band} className="text-sm px-4 py-1.5 font-semibold">
            {getBandLabel(band)}
          </Badge>
        </div>

        {/* Verdict + flags */}
        <div className="flex-1 min-w-0 space-y-5">
          <div>
            <h1 className="font-display font-bold text-2xl text-text-primary mb-2">Authenticity Score</h1>
            <p className="text-sm font-body text-text-muted leading-relaxed max-w-xl">{verdict}</p>
          </div>

          {/* Summary chips */}
          <div className="flex flex-wrap gap-3">
            <SummaryChip
              icon={<AlertOctagon className="w-3.5 h-3.5" />}
              count={summary.redFlags}
              label="Red flags"
              colorClass="band-rose"
            />
            <SummaryChip
              icon={<AlertTriangle className="w-3.5 h-3.5" />}
              count={summary.warnings}
              label="Warnings"
              colorClass="band-amber"
            />
            <SummaryChip
              icon={<CheckCircle2 className="w-3.5 h-3.5" />}
              count={summary.positives}
              label="Positive"
              colorClass="band-emerald"
            />
          </div>

          {/* Confidence */}
          <div className="flex items-center gap-3">
            <span className="text-xs font-body text-text-muted">Confidence</span>
            <div className="flex-1 max-w-[160px] h-1.5 bg-bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full bg-accent rounded-full"
                style={{ width: `${Math.round(result.confidence * 100)}%` }}
              />
            </div>
            <span className="font-mono text-xs text-text-primary">{Math.round(result.confidence * 100)}%</span>
            <span className="text-xs font-body text-text-muted">
              · {result.dataPointCount} data points from {result.sourceCount} sources
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

function SummaryChip({ icon, count, label, colorClass }: {
  icon: React.ReactNode; count: number; label: string; colorClass: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-body font-medium border', colorClass)}>
      {icon}
      <span className="font-semibold">{count}</span> {label}
    </span>
  )
}
