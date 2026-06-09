import { Search, Filter, RotateCcw } from 'lucide-react'
import type { HistoryFilters } from '@/hooks/useHistory'

interface Props {
  filters: HistoryFilters
  onChange: (f: HistoryFilters) => void
  onReset: () => void
}

const SOURCES = ['All', 'LinkedIn', 'Greenhouse', 'Lever', 'Indeed']
const STATUSES = ['all', 'scored', 'saved', 'applied', 'interviewing', 'skipped']

export function FilterBar({ filters, onChange, onReset }: Props) {
  const hasFilters = !!(filters.q || (filters.source && filters.source !== 'All') || (filters.status && filters.status !== 'all'))

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none" />
        <input
          type="text"
          placeholder="Search by title or company..."
          value={filters.q ?? ''}
          onChange={e => onChange({ ...filters, q: e.target.value || undefined })}
          className="input-base pl-9"
        />
      </div>

      {/* Source */}
      <select
        value={filters.source ?? 'All'}
        onChange={e => onChange({ ...filters, source: e.target.value === 'All' ? undefined : e.target.value })}
        className="input-base w-auto min-w-[140px] cursor-pointer"
      >
        {SOURCES.map(s => <option key={s} value={s}>{s === 'All' ? 'All Sources' : s}</option>)}
      </select>

      {/* Status */}
      <select
        value={filters.status ?? 'all'}
        onChange={e => onChange({ ...filters, status: e.target.value === 'all' ? undefined : e.target.value })}
        className="input-base w-auto min-w-[140px] cursor-pointer capitalize"
      >
        {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s === 'all' ? 'All Statuses' : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
      </select>

      <div className="flex items-center gap-1 text-text-muted">
        <Filter className="w-4 h-4" />
      </div>

      {hasFilters && (
        <button
          onClick={onReset}
          className="flex items-center gap-1.5 text-xs font-body text-text-muted hover:text-danger transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      )}
    </div>
  )
}
