import { useState, useCallback } from 'react'
import { USE_MOCK } from '@/lib/api'
import { generateScoreResult } from '@/lib/mockScoreGenerator'
import { addToHistory, saveResult } from '@/lib/storage'
import { queryClient } from '@/lib/queryClient'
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
      for (let p = 10; p <= 90; p += 15) {
        await new Promise(r => setTimeout(r, 200))
        setProgress(p)
      }
      await new Promise(r => setTimeout(r, 300))
      setProgress(100)

      const generated = generateScoreResult(jobUrl)
      const mockId = 'mock-' + Date.now()

      setResult(generated)
      setJobId(mockId)
      saveResult(mockId, generated)

      addToHistory({
        id: mockId,
        jobTitle: generated.jobTitle,
        company: generated.company,
        source: generated.source as import('@/types/domain').JobSource,
        score: generated.score,
        band: generated.band,
        daysOpen: Number(generated.quickStats.find(s => s.label === 'Days Open')?.value.replace('d', '') ?? 30),
        redFlags: generated.redFlags.length,
        status: 'scored',
        analyzedAt: new Date().toISOString(),
        url: jobUrl,
      })
      queryClient.invalidateQueries({ queryKey: ['history'] })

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
