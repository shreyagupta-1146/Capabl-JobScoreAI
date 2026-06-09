import { motion } from 'framer-motion'
import { StatCard } from './StatCard'
import type { QuickStat } from '@/types/domain'

export function QuickStatsGrid({ stats }: { stats: QuickStat[] }) {
  return (
    <div>
      <h2 className="font-display font-semibold text-lg text-text-primary mb-4">Quick Stats</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.06, duration: 0.4 }}
          >
            <StatCard stat={stat} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
