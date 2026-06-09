import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Search, ArrowRight, Upload, Link2 } from 'lucide-react'
import { useScoreJob } from '@/hooks/useScoreJob'
import { EXAMPLE_URLS } from '@/data/mockData'
import { cn } from '@/lib/cn'

export function UrlScorerInput() {
  const [url, setUrl] = useState('')
  const navigate = useNavigate()
  const { state, progress, score } = useScoreJob()
  const loading = state === 'loading'

  const handleScore = async () => {
    if (!url.trim()) return
    const jobId = await score(url)
    if (jobId) navigate(`/analyze/${jobId}`)
  }

  return (
    <div className="w-full max-w-2xl mx-auto space-y-4">
      {/* Main input */}
      <div className="relative flex items-stretch gap-0 bg-bg-elevated border border-border-subtle rounded-2xl overflow-hidden focus-within:border-accent/40 focus-within:ring-1 focus-within:ring-accent/20 transition-all duration-200 shadow-card">
        <div className="flex items-center pl-4 pr-2 text-text-muted">
          <Link2 className="w-4 h-4" />
        </div>
        <input
          type="url"
          value={url}
          onChange={e => setUrl(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleScore()}
          placeholder="Paste a LinkedIn, Indeed, Greenhouse, or Lever job URL..."
          className="flex-1 bg-transparent py-4 text-sm font-mono text-text-primary placeholder:text-text-muted focus:outline-none min-w-0"
        />
        <button
          onClick={handleScore}
          disabled={loading || !url.trim()}
          className={cn(
            'flex items-center gap-2 px-5 py-4 text-sm font-body font-semibold transition-all duration-200 whitespace-nowrap',
            'bg-accent text-bg-base hover:bg-accent-600 disabled:opacity-50 disabled:cursor-not-allowed',
            'border-l border-accent/20',
          )}
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Scoring...
            </>
          ) : (
            <>
              <Search className="w-4 h-4" />
              Score Now
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Progress bar */}
      {loading && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-2"
        >
          <div className="flex justify-between text-xs font-mono text-text-muted">
            <span>Analyzing {progress < 30 ? 'job posting metadata' : progress < 60 ? 'team signals' : progress < 90 ? 'compensation data' : 'building score'}...</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1 bg-bg-surface rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-accent to-accent-600 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </motion.div>
      )}

      {/* Upload option */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-border-subtle" />
        <span className="text-xs font-body text-text-muted">or</span>
        <div className="flex-1 h-px bg-border-subtle" />
      </div>
      <button
        onClick={() => navigate('/analyze/demo-upload')}
        className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl border border-dashed border-border-subtle text-text-muted hover:border-accent/30 hover:text-accent hover:bg-accent/5 transition-all duration-200 text-sm font-body"
      >
        <Upload className="w-4 h-4" />
        Drop or upload a job description file (PDF, DOCX, TXT)
      </button>

      {/* Example chips */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-body text-text-muted">Try:</span>
        {EXAMPLE_URLS.map(ex => (
          <button
            key={ex}
            onClick={() => setUrl('https://' + ex.replace('...', ''))}
            className="text-xs font-mono text-text-muted bg-bg-elevated border border-border-subtle rounded-lg px-2.5 py-1 hover:text-accent hover:border-accent/30 transition-all duration-150"
          >
            {ex}
          </button>
        ))}
      </div>

      {/* Trust row */}
      <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 pt-2">
        {['No account required', 'Results in under 5 seconds', 'Powered by 12 live signals'].map(t => (
          <span key={t} className="flex items-center gap-1.5 text-xs font-body text-text-muted">
            <span className="w-1.5 h-1.5 rounded-full bg-accent/60" />
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}
