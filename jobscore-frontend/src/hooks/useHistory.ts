import { useQuery } from '@tanstack/react-query'
import { mockAnalyses } from '@/data/mockData'
import { USE_MOCK } from '@/lib/api'
import type { Analysis } from '@/types/domain'

export interface HistoryFilters {
  q?: string
  source?: string
  status?: string
  minScore?: number
  maxScore?: number
  sort?: string
  page?: number
}

export function useHistory(filters: HistoryFilters = {}) {
  return useQuery({
    queryKey: ['history', filters],
    queryFn: async (): Promise<{ items: Analysis[]; total: number }> => {
      if (USE_MOCK) {
        let items = [...mockAnalyses]
        if (filters.q) {
          const q = filters.q.toLowerCase()
          items = items.filter(a => a.jobTitle.toLowerCase().includes(q) || a.company.toLowerCase().includes(q))
        }
        if (filters.source) items = items.filter(a => a.source === filters.source)
        if (filters.status) items = items.filter(a => a.status === filters.status)
        if (filters.minScore != null) items = items.filter(a => a.score >= filters.minScore!)
        if (filters.maxScore != null) items = items.filter(a => a.score <= filters.maxScore!)
        return { items, total: items.length }
      }
      const { api } = await import('@/lib/api')
      const params = new URLSearchParams(filters as Record<string, string>)
      const { data } = await api.get(`/api/history?${params}`)
      return data
    },
  })
}
