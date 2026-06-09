import { forwardRef } from 'react'
import { cn } from '@/lib/cn'

interface Props extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean
  padding?: 'sm' | 'md' | 'lg' | 'none'
}

export const GlassCard = forwardRef<HTMLDivElement, Props>(
  ({ className, hover, padding = 'md', children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'glass-card',
        hover && 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover cursor-pointer',
        padding === 'sm' && 'p-4',
        padding === 'md' && 'p-6',
        padding === 'lg' && 'p-8',
        padding === 'none' && '',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  ),
)
GlassCard.displayName = 'GlassCard'
