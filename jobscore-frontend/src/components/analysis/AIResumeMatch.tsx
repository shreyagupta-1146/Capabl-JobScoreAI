import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, FileText, Loader2, ChevronDown, ChevronUp } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/cn'
import type { MatchState } from '@/hooks/useResumeMatch'

interface Props {
  state: MatchState
  text: string
  fileName: string
}

function MarkdownLine({ line }: { line: string }) {
  if (line.startsWith('## ')) {
    return <h3 className="font-display font-bold text-base text-text-primary mt-4 mb-1">{line.slice(3)}</h3>
  }
  if (line.startsWith('✓ ')) {
    return <p className="text-sm font-body text-accent flex gap-2"><span>✓</span><span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} /></p>
  }
  if (line.startsWith('⚠ ')) {
    return <p className="text-sm font-body text-warn flex gap-2"><span>⚠</span><span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} /></p>
  }
  if (line.startsWith('✗ ')) {
    return <p className="text-sm font-body text-danger flex gap-2"><span>✗</span><span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') }} /></p>
  }
  if (line.match(/^\d+\. /)) {
    return <p className="text-sm font-body text-text-primary" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>') }} />
  }
  if (!line.trim()) return <div className="h-2" />
  return <p className="text-sm font-body text-text-muted leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>') }} />
}

export function AIResumeMatch({ state, text, fileName }: Props) {
  const [collapsed, setCollapsed] = useState(false)

  if (state === 'idle') return null

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div
        className="flex items-center justify-between p-5 border-b border-border-subtle cursor-pointer"
        onClick={() => state === 'done' && setCollapsed(c => !c)}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent/15 border border-accent/20 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent" />
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-text-primary">AI Résumé Match</h3>
            <p className="text-xs font-body text-text-muted mt-0.5 flex items-center gap-1.5">
              <FileText className="w-3 h-3" />
              {fileName}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {state === 'analyzing' && (
            <div className="flex items-center gap-2 text-xs font-body text-accent">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Analyzing with RAG…
            </div>
          )}
          {state === 'done' && (
            <span className="text-xs font-body text-accent bg-accent/10 px-2.5 py-1 rounded-full">Analysis complete</span>
          )}
          {state === 'done' && (
            collapsed
              ? <ChevronDown className="w-4 h-4 text-text-muted" />
              : <ChevronUp className="w-4 h-4 text-text-muted" />
          )}
        </div>
      </div>

      {/* RAG badge */}
      <div className="px-5 pt-3 pb-1">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono tracking-widest text-accent/70 bg-accent/5 border border-accent/15 px-2 py-0.5 rounded">RAG</span>
          <span className="text-[10px] font-mono tracking-widest text-text-muted bg-bg-elevated border border-border-subtle px-2 py-0.5 rounded">sentence-transformers</span>
          <span className="text-[10px] font-mono tracking-widest text-text-muted bg-bg-elevated border border-border-subtle px-2 py-0.5 rounded">claude-haiku-4-5</span>
          <span className="text-xs font-body text-text-subtle ml-1">Retrieval-augmented résumé analysis</span>
        </div>
      </div>

      {/* Body */}
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={false}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="px-5 py-4 space-y-0.5 min-h-[80px]">
              {state === 'analyzing' && !text && (
                <div className="flex items-center gap-3 text-sm font-body text-text-muted py-4">
                  <Loader2 className="w-4 h-4 animate-spin text-accent" />
                  Embedding résumé chunks and retrieving matching JD passages…
                </div>
              )}
              {text && text.split('\n').map((line, i) => <MarkdownLine key={i} line={line} />)}
              {state === 'analyzing' && (
                <span className="inline-block w-1.5 h-4 bg-accent animate-pulse rounded-sm ml-0.5 align-middle" />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  )
}
