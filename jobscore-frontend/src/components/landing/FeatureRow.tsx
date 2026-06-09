import { motion } from 'framer-motion'
import { Activity, ShieldCheck, BarChart2, Lock, UserCheck, Globe } from 'lucide-react'

const FEATURES = [
  { icon: Activity, title: 'Real-time Signals', desc: '12 live data points from verified sources, refreshed every 24 hours.' },
  { icon: BarChart2, title: 'Per-posting Scores', desc: 'Not a company rating — a specific score for that exact active role.' },
  { icon: ShieldCheck, title: 'Ethical Data Only', desc: 'Compliant sources only. No illegal scraping, no privacy violations.' },
  { icon: Lock, title: 'Resume Security', desc: 'Uploaded files are encrypted at rest and auto-deleted after 48 hours.' },
  { icon: UserCheck, title: 'Recruiter Verification', desc: 'We verify that companies and recruiters behind postings are real.' },
  { icon: Globe, title: 'Remote & Local', desc: 'Distance, timezone fit, and remote-preference signals included.' },
]

export function FeatureRow() {
  return (
    <section className="py-24 px-4 sm:px-6 bg-bg-surface/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs font-body font-medium text-accent uppercase tracking-widest">Features</span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-text-primary mt-3">
            Every signal that matters
          </h2>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map(({ icon: Icon, title, desc }, i) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.07, duration: 0.5 }}
              className="glass-card p-5 group hover:-translate-y-0.5 transition-transform duration-200"
            >
              <div className="w-9 h-9 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center mb-4 group-hover:bg-accent/15 transition-colors">
                <Icon className="w-4 h-4 text-accent" />
              </div>
              <h3 className="font-display font-semibold text-sm text-text-primary mb-1.5">{title}</h3>
              <p className="text-sm font-body text-text-muted leading-relaxed">{desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
