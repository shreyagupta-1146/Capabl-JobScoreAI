import { SearchX, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/Button'

export function EmptyState({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-bg-elevated border border-border-subtle flex items-center justify-center">
        <SearchX className="w-6 h-6 text-text-muted" />
      </div>
      <div>
        <p className="font-display font-semibold text-text-primary text-base">No analyses match your filters</p>
        <p className="text-sm font-body text-text-muted mt-1">Try adjusting the search or filters to find what you're looking for.</p>
      </div>
      <Button variant="outline" size="sm" onClick={onReset}>
        <RotateCcw className="w-4 h-4" />
        Clear all filters
      </Button>
    </div>
  )
}
