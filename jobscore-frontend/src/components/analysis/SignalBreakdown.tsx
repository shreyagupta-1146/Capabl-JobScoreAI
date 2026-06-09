import { motion } from 'framer-motion'
import { SignalAccordion } from './SignalAccordion'
import type { Signal } from '@/types/domain'

export function SignalBreakdown({ signals }: { signals: Signal[] }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display font-semibold text-lg text-text-primary">
          Signal Breakdown
          <span className="text-text-muted font-body font-normal text-sm ml-2">— {signals.length} signals analyzed</span>
        </h2>
      </div>
      <div className="space-y-2">
        {signals.map((signal, i) => (
          <motion.div
            key={signal.name}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04, duration: 0.35 }}
          >
            <SignalAccordion signal={signal} />
          </motion.div>
        ))}
      </div>
    </div>
  )
}
