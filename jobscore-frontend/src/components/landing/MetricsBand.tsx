import { motion } from 'framer-motion'
import { TrendingUp, Shield, Clock, Target } from 'lucide-react'

const METRICS = [
  { icon: Target, value: '10,284', label: 'Postings Scored', color: 'text-accent' },
  { icon: Shield, value: '92%', label: 'Ghost Job Accuracy', color: 'text-accent' },
  { icon: Clock, value: '14h', label: 'Saved Per Week', color: 'text-warn' },
  { icon: TrendingUp, value: '3,847', label: 'Worth-Applying Found', color: 'text-info' },
]

export function MetricsBand() {
  return (
    <section className="relative py-16 border-y border-border-subtle bg-bg-surface/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <p className="text-center text-xs font-body font-medium text-text-muted uppercase tracking-widest mb-10">
          Platform Metrics — Numbers that matter to job seekers
        </p>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {METRICS.map(({ icon: Icon, value, label, color }, i) => (
            <motion.div
              key={label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.5 }}
              className="flex flex-col items-center gap-2 text-center"
            >
              <div className="w-10 h-10 rounded-xl bg-bg-elevated border border-border-subtle flex items-center justify-center mb-1">
                <Icon className={`w-5 h-5 ${color}`} />
              </div>
              <span className={`font-display font-bold text-3xl ${color}`}>{value}</span>
              <span className="text-sm font-body text-text-muted">{label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
