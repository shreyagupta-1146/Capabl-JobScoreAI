import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'
import { UrlScorerInput } from './UrlScorerInput'

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] },
})

export function Hero() {
  return (
    <section className="relative min-h-screen flex flex-col items-center justify-center pt-24 pb-16 px-4 overflow-hidden">
      {/* Background glow + grid */}
      <div className="absolute inset-0 hero-glow-bg pointer-events-none" />
      <div className="absolute inset-0 hero-grid-bg opacity-60 pointer-events-none" />

      {/* Soft radial blur spots */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-accent/6 rounded-full blur-[100px] pointer-events-none" />

      <div className="relative z-10 flex flex-col items-center text-center gap-8 w-full max-w-4xl mx-auto">
        {/* Eyebrow pill */}
        <motion.div {...fadeUp(0)}>
          <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 text-accent text-xs font-body font-medium tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Job Authenticity Scoring
          </span>
        </motion.div>

        {/* Headline */}
        <motion.div {...fadeUp(0.08)} className="space-y-2">
          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl text-text-primary leading-[1.08] tracking-tight">
            Score Any Job
          </h1>
          <h1 className="font-display font-bold text-5xl sm:text-6xl lg:text-7xl leading-[1.08] tracking-tight gradient-text-accent">
            Posting Instantly
          </h1>
        </motion.div>

        {/* Sub-copy */}
        <motion.p
          {...fadeUp(0.16)}
          className="text-base sm:text-lg text-text-muted font-body max-w-xl leading-relaxed"
        >
          Stop wasting hours on ghost jobs. We analyze 12 real-time signals — team churn, compensation drift, reposting patterns — and give every job a 0–100 authenticity score before you apply.
        </motion.p>

        {/* URL Input */}
        <motion.div {...fadeUp(0.22)} className="w-full">
          <UrlScorerInput />
        </motion.div>
      </div>
    </section>
  )
}
