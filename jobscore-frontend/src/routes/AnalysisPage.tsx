import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, RefreshCw } from 'lucide-react'
import { ScoreHeader } from '@/components/analysis/ScoreHeader'
import { QuickStatsGrid } from '@/components/analysis/QuickStatsGrid'
import { SignalBreakdown } from '@/components/analysis/SignalBreakdown'
import { FileDropzone } from '@/components/analysis/FileDropzone'
import { Recommendation } from '@/components/analysis/Recommendation'
import { SimilarRoles } from '@/components/analysis/SimilarRoles'
import { AnalysisActions } from '@/components/analysis/AnalysisActions'
import { AIResumeMatch } from '@/components/analysis/AIResumeMatch'
import { AICoach } from '@/components/analysis/AICoach'
import { Confetti } from '@/components/ui/Confetti'
import { SkeletonCard } from '@/components/ui/Skeleton'
import { Footer } from '@/components/layout/Footer'
import { useJob } from '@/hooks/useJob'
import { useResumeMatch } from '@/hooks/useResumeMatch'
import { useAICoach } from '@/hooks/useAICoach'
import { mockScoreLow } from '@/data/mockData'

export default function AnalysisPage() {
  const { jobId } = useParams<{ jobId: string }>()
  const navigate = useNavigate()

  const isDemo = jobId === 'demo' || jobId === 'demo-upload'
  const { data: fetched, isLoading } = useJob(isDemo ? undefined : jobId)
  const result = isDemo ? mockScoreLow : fetched

  const resumeMatch = useResumeMatch()
  const coach = useAICoach()

  if (isLoading && !result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16 space-y-6">
        <SkeletonCard />
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)}
        </div>
        <SkeletonCard />
      </div>
    )
  }

  if (!result) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16 text-center space-y-4">
        <p className="font-display font-semibold text-xl text-text-primary">Analysis not found</p>
        <button onClick={() => navigate('/')} className="btn-outline">Go Home</button>
      </div>
    )
  }

  // Derive company + title from stored history or fallback
  const company = (() => {
    try {
      const h = localStorage.getItem('jobscore_history')
      if (!h) return 'this company'
      const items = JSON.parse(h) as Array<{ id: string; company: string; jobTitle: string }>
      const entry = items.find(i => i.id === jobId)
      return entry?.company ?? 'this company'
    } catch { return 'this company' }
  })()

  const jobTitle = (() => {
    try {
      const h = localStorage.getItem('jobscore_history')
      if (!h) return 'Software Engineer'
      const items = JSON.parse(h) as Array<{ id: string; company: string; jobTitle: string }>
      const entry = items.find(i => i.id === jobId)
      return entry?.jobTitle ?? 'Software Engineer'
    } catch { return 'Software Engineer' }
  })()

  return (
    <>
      <Confetti trigger={result.score >= 80} />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Back + actions bar */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-sm font-body text-text-muted hover:text-text-primary transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-body text-text-muted hover:text-accent transition-colors"
          >
            <RefreshCw className="w-4 h-4" />
            Score another
          </button>
        </div>

        <div className="space-y-8">
          {/* Score hero */}
          <ScoreHeader result={result} />

          {/* Quick stats */}
          <QuickStatsGrid stats={result.quickStats} />

          {/* Signal breakdown */}
          <SignalBreakdown signals={result.signals} />

          {/* AI Coach — agentic reasoning panel */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}>
            <AICoach
              state={coach.state}
              steps={coach.steps}
              text={coach.text}
              currentStep={coach.currentStep}
              onRun={() => coach.run(result, company, jobTitle)}
            />
          </motion.div>

          {/* Résumé upload → AI match */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.24 }}
            className="glass-card p-6 space-y-4"
          >
            <FileDropzone
              label="Upload your résumé to get an AI match score"
              onFileReady={file => resumeMatch.analyze(file, result)}
            />
            <AIResumeMatch
              state={resumeMatch.state}
              text={resumeMatch.text}
              fileName={resumeMatch.state !== 'idle' ? 'résumé' : ''}
            />
          </motion.div>

          {/* Recommendation */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <Recommendation band={result.band} verdict={result.verdict} redFlags={result.redFlags} />
          </motion.div>

          {/* Actions */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
            <AnalysisActions jobId={jobId ?? 'demo'} />
          </motion.div>

          {/* Similar roles */}
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <SimilarRoles roles={result.similar} />
          </motion.div>
        </div>
      </div>
      <Footer />
    </>
  )
}
