import { useQuery } from '@tanstack/react-query'
import { mockScoreLow, mockAnalyses } from '@/data/mockData'
import { USE_MOCK } from '@/lib/api'
import { getResult, getStoredHistory, saveResult } from '@/lib/storage'
import { generateScoreResult } from '@/lib/mockScoreGenerator'
import type { ScoreResult } from '@/types/domain'

export function useJob(jobId: string | undefined) {
  return useQuery({
    queryKey: ['job', jobId],
    enabled: !!jobId,
    queryFn: async (): Promise<ScoreResult> => {
      if (USE_MOCK) {
        await new Promise(r => setTimeout(r, 100))
        // 1. Check in-memory + localStorage cache (keyed by mockId from scoring)
        const stored = jobId ? getResult(jobId) : null
        if (stored) return stored
        // 2. Result missing (scored item with old/failed storage) — regenerate from localStorage history URL
        if (jobId) {
          const history = getStoredHistory()
          const entry = history.find(h => h.id === jobId)
          if (entry?.url) {
            const regenerated = generateScoreResult(entry.url)
            saveResult(jobId, regenerated)
            return regenerated
          }
          // 3. Dashboard table item (baseline mockAnalyses, never in localStorage) — regenerate from its URL
          const mockEntry = mockAnalyses.find(m => m.id === jobId)
          if (mockEntry?.url) {
            const regenerated = generateScoreResult(mockEntry.url)
            saveResult(jobId, regenerated)
            return regenerated
          }
        }
        // 4. Demo route or truly unknown ID
        return mockScoreLow
      }
      const { api } = await import('@/lib/api')
      const { data } = await api.get(`/api/jobs/${jobId}`)
      return data
    },
  })
}
