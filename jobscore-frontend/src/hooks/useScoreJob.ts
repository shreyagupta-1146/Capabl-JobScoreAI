import { useState, useCallback } from 'react'
import { USE_MOCK } from '@/lib/api'
import { mockScoreLow, mockScoreHigh } from '@/data/mockData'
import type { ScoreResult } from '@/types/domain'

export type ScoringState = 'idle' | 'loading' | 'done' | 'error'

export function useScoreJob() {
  const [state, setState] = useState<ScoringState>('idle')
  const [result, setResult] = useState<ScoreResult | null>(null)
  const [jobId, setJobId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [progress, setProgress] = useState(0)

  const score = useCallback(async (jobUrl: string) => {
    setState('loading')
    setError(null)
    setProgress(0)

    if (USE_MOCK) {
      // Simulate progressive loading
      for (let p = 10; p <= 90; p += 15) {
        await new Promise(r => setTimeout(r, 200))
        setProgress(p)
      }
      await new Promise(r => setTimeout(r, 300))
      setProgress(100)
      const mockId = 'mock-' + Date.now()
      const mockResult = jobUrl.toLowerCase().includes('linear') || jobUrl.toLowerCase().includes('vercel')
        ? mockScoreHigh
        : mockScoreLow
      setResult(mockResult)
      setJobId(mockId)
      setState('done')
      return mockId
    }

    try {
      const { api } = await import('@/lib/api')
      const { data } = await api.post<{ taskId: string }>('/api/score', { jobUrl })
      const taskId = data.taskId
      setJobId(taskId)

      const poll = async (): Promise<void> => {
        const { data: t } = await api.get<{ status: string; progress: number; result?: ScoreResult }>(`/api/score/${taskId}`)
        setProgress(t.progress ?? 0)
        if (t.status === 'completed' && t.result) {
          setResult(t.result)
          setState('done')
        } else if (t.status === 'failed') {
          throw new Error('Scoring failed')
        } else {
          await new Promise(r => setTimeout(r, 800))
          return poll()
        }
      }
      await poll()
      return taskId
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Failed to score job'
      setError(msg)
      setState('error')
    }
  }, [])

  const reset = useCallback(() => {
    setState('idle')
    setResult(null)
    setJobId(null)
    setError(null)
    setProgress(0)
  }, [])

  return { state, result, jobId, error, progress, score, reset }
}
