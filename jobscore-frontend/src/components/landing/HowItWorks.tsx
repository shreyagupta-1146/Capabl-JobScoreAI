import { motion } from 'framer-motion'
import { Link2, Zap, CheckCircle2, ChevronRight } from 'lucide-react'

const STEPS = [
  {
    num: '01',
    icon: Link2,
    title: 'Paste URL',
    desc: 'Drop in any LinkedIn, Indeed, Greenhouse, or Lever job URL — or upload a JD file directly.',
    color: 'text-info',
    bg: 'bg-info/10 border-info/20',
  },
  {
    num: '02',
    icon: Zap,
    title: 'Get Score',
    desc: '12 live signals are analyzed in seconds: team churn, comp drift, posting age, hiring-manager activity, and more.',
    color: 'text-warn',
    bg: 'bg-warn/10 border-warn/20',
  },
  {
    num: '03',
    icon: CheckCircle2,
    title: 'Apply Smart',
    desc: 'A 0–100 score + per-signal breakdown tells you exactly if the role is worth your time before you write a single cover letter.',
    color: 'text-accent',
    bg: 'bg-accent/10 border-accent/20',
  },
]

export function HowItWorks() {
  return (
    <section className="py-24 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="text-xs font-body font-medium text-accent uppercase tracking-widest">How it works</span>
          <h2 className="font-display font-bold text-3xl sm:text-4xl text-text-primary mt-3">
            Three steps. Under five seconds.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6 relative">
          {/* Connector lines */}
          <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px bg-gradient-to-r from-border-subtle via-accent/30 to-border-subtle" />

          {STEPS.map(({ num, icon: Icon, title, desc, color, bg }, i) => (
            <motion.div
              key={num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              className="glass-card p-6 hover:-translate-y-1 transition-transform duration-200"
            >
              <div className="flex items-start gap-4">
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center flex-shrink-0 ${bg}`}>
                  <Icon className={`w-5 h-5 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="font-mono text-xs text-text-muted">{num}</span>
                    <ChevronRight className="w-3 h-3 text-border-subtle" />
                    <h3 className="font-display font-semibold text-base text-text-primary">{title}</h3>
                  </div>
                  <p className="text-sm font-body text-text-muted leading-relaxed">{desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
