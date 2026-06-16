import { useState, useMemo } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, RefreshCw } from 'lucide-react'
import { KpiCard } from '@/components/dashboard/KpiCard'
import { ScoreAnalytics } from '@/components/dashboard/ScoreAnalytics'
import { FilterBar } from '@/components/dashboard/FilterBar'
import { AnalysesTable } from '@/components/dashboard/AnalysesTable'
import { EmptyState } from '@/components/dashboard/EmptyState'
import { ExportCsvButton } from '@/components/dashboard/ExportCsvButton'
import { Footer } from '@/components/layout/Footer'
import { useHistory, type HistoryFilters } from '@/hooks/useHistory'
import { formatDate } from '@/lib/format'
import { queryClient } from '@/lib/queryClient'

export default function DashboardPage() {
  const [filters, setFilters] = useState<HistoryFilters>({})
  const { data, isLoading } = useHistory(filters)

  const analyses = data?.items ?? []
  const total = data?.total ?? analyses.length

  const stats = useMemo(() => {
    if (analyses.length === 0) return { totalAnalyzed: 0, avgScore: 0, ghostJobRate: 0, worthApplyingCount: 0 }
    const avgScore = Math.round(analyses.reduce((sum, a) => sum + a.score, 0) / analyses.length)
    const ghostCount = analyses.filter(a => a.score < 50).length
    const worthCount = analyses.filter(a => a.score >= 80).length
    return {
      totalAnalyzed: total,
      avgScore,
      ghostJobRate: ghostCount / analyses.length,
      worthApplyingCount: worthCount,
    }
  }, [analyses, total])

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-24 pb-16 space-y-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h1 className="font-display font-bold text-3xl text-text-primary">Analysis Dashboard</h1>
            <p className="text-sm font-body text-text-muted mt-1">
              Last updated {formatDate(new Date().toISOString())}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              className="btn-ghost text-sm"
              onClick={() => queryClient.invalidateQueries({ queryKey: ['history'] })}
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <Link to="/">
              <button className="btn-primary">
                <Plus className="w-4 h-4" />
                New Analysis
              </button>
            </Link>
          </div>
        </motion.div>

        {/* KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.06 }}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <KpiCard
            title="Total Analyzed"
            value={stats.totalAnalyzed.toLocaleString()}
            sub="All time"
            trend={12}
            colorClass="text-info"
          />
          <KpiCard
            title="Avg Authenticity Score"
            value={stats.avgScore}
            sub="Across all postings"
            trend={4}
            colorClass="text-accent"
          />
          <KpiCard
            title="Ghost Job Rate"
            value={`${Math.round(stats.ghostJobRate * 100)}%`}
            sub="Score < 50"
            trend={-3}
            colorClass="text-danger"
          />
          <KpiCard
            title="Worth Applying"
            value={stats.worthApplyingCount.toLocaleString()}
            sub="Score ≥ 80"
            trend={8}
            colorClass="text-accent"
          />
        </motion.div>

        {/* Analytics Chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 }}>
          <ScoreAnalytics />
        </motion.div>

        {/* Table section */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="glass-card overflow-hidden"
        >
          <div className="p-6 border-b border-border-subtle">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
              <div>
                <h2 className="font-display font-semibold text-base text-text-primary">Your Analyses</h2>
                <p className="text-xs font-body text-text-muted mt-0.5">
                  Showing {analyses.length} of {total} analyses
                </p>
              </div>
              <ExportCsvButton analyses={analyses} />
            </div>
            <FilterBar
              filters={filters}
              onChange={setFilters}
              onReset={() => setFilters({})}
            />
          </div>

          {isLoading ? (
            <div className="p-12 text-center text-text-muted text-sm font-body">Loading analyses…</div>
          ) : analyses.length === 0 ? (
            <EmptyState onReset={() => setFilters({})} />
          ) : (
            <AnalysesTable analyses={analyses} />
          )}
        </motion.div>
      </div>
      <Footer />
    </div>
  )
}
