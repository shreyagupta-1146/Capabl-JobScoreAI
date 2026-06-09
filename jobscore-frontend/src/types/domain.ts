export type ScoreBand = 'worth-applying' | 'caution' | 'danger'
export type SignalTone = 'positive' | 'warn' | 'danger' | 'neutral'
export type SignalTrend = 'up' | 'down' | 'flat'
export type AnalysisStatus = 'scored' | 'saved' | 'applied' | 'interviewing' | 'skipped'
export type JobSource = 'LinkedIn' | 'Indeed' | 'Greenhouse' | 'Lever' | 'Generic'

export interface QuickStat {
  icon: string
  value: string
  label: string
  sub: string
  tone: SignalTone
}

export interface Signal {
  name: string
  value: string
  weight: number
  normalized: number
  trend: SignalTrend
  tone: SignalTone
  explanation: string
  dataPoints?: string[]
}

export interface SimilarRole {
  id: string
  title: string
  company: string
  source: JobSource
  score: number
  band: ScoreBand
  status: string
  url: string
}

export interface ScoreResult {
  score: number
  band: ScoreBand
  verdict: string
  summary: {
    redFlags: number
    warnings: number
    positives: number
  }
  confidence: number
  quickStats: QuickStat[]
  signals: Signal[]
  redFlags: string[]
  similar: SimilarRole[]
  dataPointCount: number
  sourceCount: number
}

export interface JobPosting {
  id: string
  title: string
  company: string
  location: string
  source: JobSource
  url: string
  postedAt: string
  score: ScoreResult
}

export interface Analysis {
  id: string
  jobTitle: string
  company: string
  source: JobSource
  score: number
  band: ScoreBand
  daysOpen: number
  redFlags: number
  status: AnalysisStatus
  analyzedAt: string
  url: string
}

export interface DashboardStats {
  totalAnalyzed: number
  avgScore: number
  ghostJobRate: number
  worthApplyingCount: number
}

export interface TrendPoint {
  date: string
  score: number
  count: number
}

export interface DistributionPoint {
  range: string
  count: number
  band: ScoreBand
}
