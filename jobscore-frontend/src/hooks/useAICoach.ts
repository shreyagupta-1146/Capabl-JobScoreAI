import { useState, useCallback } from 'react'
import { USE_MOCK } from '@/lib/api'
import type { ScoreResult } from '@/types/domain'
import { getMockCoachSteps, getMockCoachText, type AgentStep } from '@/lib/mockAI'

export type CoachState = 'idle' | 'thinking' | 'done' | 'error'

export function useAICoach() {
  const [state, setState] = useState<CoachState>('idle')
  const [steps, setSteps] = useState<AgentStep[]>([])
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [currentStep, setCurrentStep] = useState(-1)

  const run = useCallback(async (result: ScoreResult, company: string, jobTitle: string) => {
    setState('thinking')
    setSteps([])
    setText('')
    setError(null)
    setCurrentStep(-1)

    if (USE_MOCK) {
      const agentSteps = getMockCoachSteps(result, company)
      const fullText = getMockCoachText(result, company, jobTitle)

      // Animate agent steps one by one
      for (let i = 0; i < agentSteps.length - 1; i++) {
        setCurrentStep(i)
        setSteps(prev => [...prev, agentSteps[i]])
        await new Promise(r => setTimeout(r, 420 + i * 80))
      }

      // Last step = writing the report
      setSteps(prev => [...prev, agentSteps[agentSteps.length - 1]])
      setCurrentStep(agentSteps.length - 1)

      // Stream the text
      const chunkSize = 5
      for (let i = 0; i < fullText.length; i += chunkSize) {
        await new Promise(r => setTimeout(r, 15))
        setText(fullText.slice(0, i + chunkSize))
      }
      setText(fullText)
      setState('done')
      return
    }

    try {
      const { api } = await import('@/lib/api')
      const fd = new FormData()
      fd.append('job_title', jobTitle)
      fd.append('company', company)
      fd.append('score', String(result.score))
      fd.append('band', result.band)
      fd.append('red_flag_signals', result.signals.filter(s => s.tone === 'danger').map(s => s.name).join(','))
      fd.append('verdict', result.verdict)

      const response = await fetch(`${(api.defaults as { baseURL?: string }).baseURL ?? ''}/api/ai/coach`, {
        method: 'POST',
        body: fd,
      })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No stream')

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        for (const line of decoder.decode(value).split('\n')) {
          if (!line.startsWith('data: ')) continue
          const raw = line.slice(6)
          if (raw === '[DONE]') { setState('done'); return }
          try {
            const ev = JSON.parse(raw)
            if (ev.type === 'text') setText(prev => prev + ev.content)
            else if (ev.type === 'tool_call') setSteps(prev => [...prev, { type: 'tool_call', label: ev.name, detail: JSON.stringify(ev.inputs).slice(0, 60) }])
            else if (ev.type === 'tool_result') setSteps(prev => [...prev, { type: 'tool_result', label: ev.name, detail: 'result received' }])
          } catch {}
        }
      }
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Coach failed')
      setState('error')
    }
  }, [])

  const reset = useCallback(() => {
    setState('idle')
    setSteps([])
    setText('')
    setError(null)
    setCurrentStep(-1)
  }, [])

  return { state, steps, text, error, currentStep, run, reset }
}
