import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { ChevronDown, TrendingUp, TrendingDown, Minus, CheckCircle2, AlertTriangle, AlertOctagon, Circle } from 'lucide-react'
import { cn } from '@/lib/cn'
import { getToneColor } from '@/lib/scoreBand'
import type { Signal } from '@/types/domain'

const TREND_ICONS = {
  up: TrendingUp,
  down: TrendingDown,
  flat: Minus,
}

const TONE_ICONS = {
  positive: CheckCircle2,
  warn: AlertTriangle,
  danger: AlertOctagon,
  neutral: Circle,
}

export function SignalAccordion({ signal }: { signal: Signal }) {
  const [open, setOpen] = useState(false)
  const color = getToneColor(signal.tone)
  const TrendIcon = TREND_ICONS[signal.trend]
  const ToneIcon = TONE_ICONS[signal.tone]

  return (
    <div className="border border-border-subtle rounded-xl overflow-hidden transition-colors hover:border-opacity-60">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-4 p-4 text-left bg-bg-surface/60 hover:bg-bg-elevated transition-colors"
      >
        {/* Tone icon */}
        <ToneIcon className="w-4 h-4 flex-shrink-0" style={{ color }} />

        {/* Name + value */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-4">
            <span className="font-body font-medium text-sm text-text-primary">{signal.name}</span>
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="font-mono text-xs font-medium" style={{ color }}>{signal.value}</span>
              <TrendIcon className="w-3.5 h-3.5" style={{ color }} />
            </div>
          </div>
          {/* Weight bar */}
          <div className="flex items-center gap-2 mt-1.5">
            <div className="flex-1 max-w-[120px] h-1 bg-bg-elevated rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${signal.normalized * 100}%`, backgroundColor: color }}
              />
            </div>
            <span className="text-xs font-mono text-text-muted">{Math.round(signal.weight * 100)}% wt.</span>
          </div>
        </div>

        <ChevronDown
          className={cn('w-4 h-4 text-text-muted flex-shrink-0 transition-transform duration-200', open && 'rotate-180')}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 pt-2 space-y-3 bg-bg-base/40">
              <p className="text-sm font-body text-text-muted leading-relaxed">{signal.explanation}</p>
              {signal.dataPoints && signal.dataPoints.length > 0 && (
                <ul className="space-y-1">
                  {signal.dataPoints.map(dp => (
                    <li key={dp} className="flex items-center gap-2 text-xs font-body text-text-muted">
                      <span className="w-1 h-1 rounded-full bg-text-muted flex-shrink-0" />
                      {dp}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
