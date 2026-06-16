import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Bot, Play, ChevronDown, ChevronUp, Loader2, Wrench, CheckCircle2, Pencil, Zap } from 'lucide-react'
import { cn } from '@/lib/cn'
import type { CoachState } from '@/hooks/useAICoach'
import type { AgentStep } from '@/lib/mockAI'

interface Props {
  state: CoachState
  steps: AgentStep[]
  text: string
  currentStep: number
  onRun: () => void
}

const STEP_ICONS = {
  planning: Zap,
  tool_call: Wrench,
  tool_result: CheckCircle2,
  writing: Pencil,
}

const STEP_COLORS = {
  planning: 'text-accent',
  tool_call: 'text-warn',
  tool_result: 'text-accent',
  writing: 'text-info',
}

function AgentLog({ steps, currentStep }: { steps: AgentStep[]; currentStep: number }) {
  if (!steps.length) return null
  return (
    <div className="bg-bg-base border border-border-subtle rounded-xl p-4 mb-4 font-mono space-y-1.5">
      <p className="text-[10px] tracking-widest text-text-subtle uppercase mb-2">Agent reasoning log</p>
      {steps.map((step, i) => {
        const Icon = STEP_ICONS[step.type]
        const color = STEP_COLORS[step.type]
        const active = i === currentStep
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.05 }}
            className={cn('flex items-start gap-2 text-xs', active ? 'text-text-primary' : 'text-text-muted')}
          >
            <Icon className={cn('w-3.5 h-3.5 mt-0.5 flex-shrink-0', color, active && 'animate-pulse')} />
            <span>
              <span className={cn('font-semibold', color)}>{step.label}</span>
              {step.detail && <span className="text-text-subtle ml-1">— {step.detail}</span>}
            </span>
          </motion.div>
        )
      })}
      {currentStep < steps.length - 1 && (
        <div className="flex items-center gap-2 text-xs text-text-subtle">
          <Loader2 className="w-3 h-3 animate-spin" />
          <span>Processing…</span>
        </div>
      )}
    </div>
  )
}

function MarkdownLine({ line }: { line: string }) {
  if (line.startsWith('## ')) {
    return <h3 className="font-display font-bold text-base text-text-primary mt-5 mb-2 first:mt-0">{line.slice(3)}</h3>
  }
  if (line.startsWith('• ')) {
    return (
      <div className="flex items-start gap-2 text-sm font-body text-text-muted">
        <span className="text-accent mt-1 flex-shrink-0">•</span>
        <span dangerouslySetInnerHTML={{ __html: line.slice(2).replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>') }} />
      </div>
    )
  }
  if (line.match(/^\d+\. /)) {
    return (
      <div className="flex items-start gap-2 text-sm font-body text-text-muted">
        <span className="text-accent font-semibold flex-shrink-0">{line.match(/^\d+/)?.[0]}.</span>
        <span dangerouslySetInnerHTML={{ __html: line.replace(/^\d+\. /, '').replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>') }} />
      </div>
    )
  }
  if (!line.trim()) return <div className="h-2" />
  return <p className="text-sm font-body text-text-muted leading-relaxed" dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong class="text-text-primary">$1</strong>') }} />
}

export function AICoach({ state, steps, text, currentStep, onRun }: Props) {
  const [logOpen, setLogOpen] = useState(true)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 }}
      className="glass-card overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-5 border-b border-border-subtle">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-bg-elevated border border-border-subtle flex items-center justify-center relative">
            <Bot className="w-4 h-4 text-accent" />
            {state === 'thinking' && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-accent rounded-full animate-pulse" />
            )}
          </div>
          <div>
            <h3 className="font-display font-semibold text-sm text-text-primary">AI Application Coach</h3>
            <p className="text-xs font-body text-text-muted mt-0.5">Agentic • Tool use • Personalized strategy</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(state === 'thinking' || state === 'done') && steps.length > 0 && (
            <button
              onClick={() => setLogOpen(o => !o)}
              className="flex items-center gap-1.5 text-xs font-body text-text-muted hover:text-text-primary transition-colors px-2.5 py-1.5 rounded-lg hover:bg-bg-elevated"
            >
              {logOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              Agent log
            </button>
          )}
          {state === 'idle' && (
            <button
              onClick={onRun}
              className="flex items-center gap-2 btn-primary text-sm"
            >
              <Play className="w-3.5 h-3.5" />
              Run Coach
            </button>
          )}
          {state === 'done' && (
            <span className="text-xs font-body text-accent bg-accent/10 px-2.5 py-1 rounded-full">Done</span>
          )}
          {state === 'thinking' && (
            <span className="flex items-center gap-1.5 text-xs font-body text-warn">
              <Loader2 className="w-3 h-3 animate-spin" /> Thinking…
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        {/* Model badges */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          <span className="text-[10px] font-mono tracking-widest text-accent/70 bg-accent/5 border border-accent/15 px-2 py-0.5 rounded">AGENTIC</span>
          <span className="text-[10px] font-mono tracking-widest text-warn/70 bg-warn/5 border border-warn/15 px-2 py-0.5 rounded">TOOL USE</span>
          <span className="text-[10px] font-mono tracking-widest text-text-muted bg-bg-elevated border border-border-subtle px-2 py-0.5 rounded">claude-haiku-4-5</span>
        </div>

        {state === 'idle' && (
          <div className="text-center py-8 space-y-3">
            <div className="w-12 h-12 rounded-xl bg-bg-elevated border border-border-subtle flex items-center justify-center mx-auto">
              <Bot className="w-6 h-6 text-text-muted" />
            </div>
            <div>
              <p className="text-sm font-body font-medium text-text-primary">Get a personalized strategy</p>
              <p className="text-xs font-body text-text-muted mt-1">The agent analyzes this posting's signals and builds a tailored application plan using tool use.</p>
            </div>
            <button onClick={onRun} className="btn-primary mx-auto flex items-center gap-2 text-sm">
              <Play className="w-3.5 h-3.5" /> Run Coach Agent
            </button>
          </div>
        )}

        {(state === 'thinking' || state === 'done') && (
          <>
            <AnimatePresence>
              {logOpen && steps.length > 0 && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  <AgentLog steps={steps} currentStep={currentStep} />
                </motion.div>
              )}
            </AnimatePresence>

            {text && (
              <div className="space-y-0.5">
                {text.split('\n').map((line, i) => <MarkdownLine key={i} line={line} />)}
                {state === 'thinking' && (
                  <span className="inline-block w-1.5 h-4 bg-accent animate-pulse rounded-sm ml-0.5 align-middle" />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </motion.div>
  )
}
