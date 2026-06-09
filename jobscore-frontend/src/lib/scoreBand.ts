import type { ScoreBand } from '@/types/domain'

export function getBand(score: number): ScoreBand {
  if (score >= 80) return 'worth-applying'
  if (score >= 50) return 'caution'
  return 'danger'
}

export function getBandLabel(band: ScoreBand): string {
  return { 'worth-applying': 'Worth Applying', caution: 'Proceed with Caution', danger: 'Skip This Role' }[band]
}

export function getBandColor(band: ScoreBand): string {
  return { 'worth-applying': '#34D399', caution: '#FBBF24', danger: '#F43F5E' }[band]
}

export function getBandClass(band: ScoreBand): string {
  return {
    'worth-applying': 'band-emerald',
    caution: 'band-amber',
    danger: 'band-rose',
  }[band]
}

export function getToneColor(tone: string): string {
  return { positive: '#34D399', warn: '#FBBF24', danger: '#F43F5E', neutral: '#8A94A6' }[tone] ?? '#8A94A6'
}
