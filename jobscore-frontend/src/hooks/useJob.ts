import { useQuery } from '@tanstack/react-query'
import { mockScoreLow, mockScoreHigh } from '@/data/mockData'
import { USE_MOCK } from '@/lib/api'
import type { ScoreResult } from '@/types/domain'

export function useJob(jobId: string | undefined) {
  return useQuery({
    queryKey: ['job', jobId],
    enabled: !!jobId,
    queryFn: async (): Promise<ScoreResult> => {
      if (USE_MOCK) {
        await new Promise(r => setTimeout(r, 400))
        return jobId?.includes('high') ? mockScoreHigh : mockScoreLow
      }
      const { api } = await import('@/lib/api')
      const { data } = await api.get(`/api/jobs/${jobId}`)
      return data
    },
  })
}
