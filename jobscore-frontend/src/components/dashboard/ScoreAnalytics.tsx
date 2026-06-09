import { useState } from 'react'
import { GlassCard } from '@/components/ui/GlassCard'
import { TrendChart } from './TrendChart'
import { DistributionChart } from './DistributionChart'
import { mockTrendData, mockDistribution } from '@/data/mockData'
import { cn } from '@/lib/cn'

export function ScoreAnalytics() {
  const [tab, setTab] = useState<'trend' | 'distribution'>('trend')

  return (
    <GlassCard>
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-display font-semibold text-base text-text-primary">Score Analytics</h2>
        <div className="flex items-center gap-1 bg-bg-elevated rounded-xl p-1 border border-border-subtle">
          {(['trend', 'distribution'] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-body font-medium transition-all duration-150 capitalize',
                tab === t ? 'bg-bg-surface text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary',
              )}
            >
              {t === 'trend' ? 'Score Trend' : 'Distribution'}
            </button>
          ))}
        </div>
      </div>
      {tab === 'trend' ? <TrendChart data={mockTrendData} /> : <DistributionChart data={mockDistribution} />}
    </GlassCard>
  )
}
