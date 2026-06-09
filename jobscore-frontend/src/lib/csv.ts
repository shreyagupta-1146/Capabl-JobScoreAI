import type { Analysis } from '@/types/domain'

export function exportToCsv(analyses: Analysis[], filename = 'jobscore-analyses.csv') {
  const headers = ['Job Title', 'Company', 'Source', 'Score', 'Band', 'Days Open', 'Red Flags', 'Status', 'Analyzed']
  const rows = analyses.map(a => [
    `"${a.jobTitle}"`,
    `"${a.company}"`,
    a.source,
    a.score,
    a.band,
    a.daysOpen,
    a.redFlags,
    a.status,
    a.analyzedAt,
  ])
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
