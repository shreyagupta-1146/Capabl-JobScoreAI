import { cn } from '@/lib/cn'

interface Props {
  className?: string
  lines?: number
}

export function Skeleton({ className }: Props) {
  return <div className={cn('skeleton rounded-lg h-4', className)} />
}

export function SkeletonCard() {
  return (
    <div className="glass-card p-6 space-y-4">
      <Skeleton className="h-5 w-2/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-3/4" />
    </div>
  )
}
