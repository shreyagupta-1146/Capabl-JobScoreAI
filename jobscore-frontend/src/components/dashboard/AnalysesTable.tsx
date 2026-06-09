import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronUp, ChevronDown, ExternalLink } from 'lucide-react'
import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/Badge'
import { getBandColor } from '@/lib/scoreBand'
import { formatRelative } from '@/lib/format'
import { cn } from '@/lib/cn'
import type { Analysis } from '@/types/domain'

type SortKey = 'score' | 'daysOpen' | 'redFlags' | 'analyzedAt'

interface Props {
  analyses: Analysis[]
}

const STATUS_COLORS: Record<string, string> = {
  scored: 'bg-info/10 text-info border-info/20',
  saved: 'bg-accent/10 text-accent border-accent/20',
  applied: 'bg-warn/10 text-warn border-warn/20',
  interviewing: 'bg-violet-500/10 text-violet-400 border-violet-500/20',
  skipped: 'bg-danger/10 text-danger border-danger/20',
}

export function AnalysesTable({ analyses }: Props) {
  const [sortKey, setSortKey] = useState<SortKey>('analyzedAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('desc') }
  }

  const sorted = [...analyses].sort((a, b) => {
    const aVal = a[sortKey]
    const bVal = b[sortKey]
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDir === 'asc' ? aVal - bVal : bVal - aVal
    }
    return sortDir === 'asc'
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal))
  })

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="ml-1 inline-flex flex-col gap-0.5">
      <ChevronUp className={cn('w-2.5 h-2.5', sortKey === k && sortDir === 'asc' ? 'text-accent' : 'text-border-subtle')} />
      <ChevronDown className={cn('w-2.5 h-2.5', sortKey === k && sortDir === 'desc' ? 'text-accent' : 'text-border-subtle')} />
    </span>
  )

  const ColHeader = ({ label, k, className }: { label: string; k?: SortKey; className?: string }) => (
    <th
      className={cn('px-4 py-3 text-left text-xs font-body font-semibold text-text-muted uppercase tracking-wider whitespace-nowrap', k && 'cursor-pointer hover:text-text-primary select-none', className)}
      onClick={k ? () => toggleSort(k) : undefined}
    >
      <span className="inline-flex items-center">
        {label}
        {k && <SortIcon k={k} />}
      </span>
    </th>
  )

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[800px]">
        <thead>
          <tr className="border-b border-border-subtle">
            <ColHeader label="Job Title" />
            <ColHeader label="Company" />
            <ColHeader label="Score" k="score" />
            <ColHeader label="Source" />
            <ColHeader label="Days Open" k="daysOpen" />
            <ColHeader label="Red Flags" k="redFlags" />
            <ColHeader label="Status" />
            <ColHeader label="Analyzed" k="analyzedAt" />
            <ColHeader label="" />
          </tr>
        </thead>
        <tbody>
          {sorted.map((a, i) => (
            <motion.tr
              key={a.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="border-b border-border-subtle/50 hover:bg-bg-elevated/40 transition-colors group"
            >
              <td className="px-4 py-3.5">
                <Link
                  to={`/analyze/${a.id}`}
                  className="font-body font-medium text-sm text-text-primary hover:text-accent transition-colors max-w-[220px] truncate block"
                >
                  {a.jobTitle}
                </Link>
              </td>
              <td className="px-4 py-3.5 text-sm font-body text-text-muted">{a.company}</td>
              <td className="px-4 py-3.5">
                <span
                  className="font-display font-bold text-base"
                  style={{ color: getBandColor(a.band) }}
                >
                  {a.score}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <Badge variant="source" source={a.source}>{a.source}</Badge>
              </td>
              <td className="px-4 py-3.5 font-mono text-xs text-text-muted">{a.daysOpen}d</td>
              <td className="px-4 py-3.5">
                {a.redFlags > 0 ? (
                  <span className="font-mono text-xs font-medium text-danger">{a.redFlags}</span>
                ) : (
                  <span className="font-mono text-xs text-text-muted">0</span>
                )}
              </td>
              <td className="px-4 py-3.5">
                <span className={cn('inline-flex items-center px-2 py-0.5 rounded-full text-xs font-body font-medium border capitalize', STATUS_COLORS[a.status] || STATUS_COLORS.scored)}>
                  {a.status}
                </span>
              </td>
              <td className="px-4 py-3.5 font-mono text-xs text-text-muted whitespace-nowrap">
                {formatRelative(a.analyzedAt)}
              </td>
              <td className="px-4 py-3.5">
                <a
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-1.5 rounded-lg text-text-muted hover:text-text-primary hover:bg-bg-elevated transition-all opacity-0 group-hover:opacity-100"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
