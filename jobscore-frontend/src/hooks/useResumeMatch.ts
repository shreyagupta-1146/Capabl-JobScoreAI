import { useState, useCallback } from 'react'
import { USE_MOCK } from '@/lib/api'
import type { ScoreResult } from '@/types/domain'
import { getMockResumeMatchText } from '@/lib/mockAI'

export type MatchState = 'idle' | 'analyzing' | 'done' | 'error'

export function useResumeMatch() {
  const [state, setState] = useState<MatchState>('idle')
  const [text, setText] = useState('')
  const [error, setError] = useState<string | null>(null)

  const analyze = useCallback(async (file: File, result: ScoreResult) => {
    setState('analyzing')
    setText('')
    setError(null)

    if (USE_MOCK) {
      // Simulate streaming delay in chunks
      const fullText = getMockResumeMatchText(result, file.name)
      const chunkSize = 6
      for (let i = 0; i < fullText.length; i += chunkSize) {
        await new Promise(r => setTimeout(r, 18))
        setText(fullText.slice(0, i + chunkSize))
      }
      setText(fullText)
      setState('done')
      return
    }

    try {
      const { api } = await import('@/lib/api')
      const fd = new FormData()
      fd.append('resume', file)
      fd.append('job_description', result.verdict)
      fd.append('score', String(result.score))

      const response = await fetch(`${(api.defaults as { baseURL?: string }).baseURL ?? ''}/api/ai/resume-match`, {
        method: 'POST',
        body: fd,
      })

      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No response stream')

      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const lines = decoder.decode(value).split('\n')
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6)
            if (data === '[DONE]') { setState('done'); return }
            try {
              const parsed = JSON.parse(data)
              if (parsed.type === 'text') setText(prev => prev + parsed.content)
            } catch {}
          }
        }
      }
      setState('done')
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Analysis failed')
      setState('error')
    }
  }, [])

  const reset = useCallback(() => {
    setState('idle')
    setText('')
    setError(null)
  }, [])

  return { state, text, error, analyze, reset }
}
