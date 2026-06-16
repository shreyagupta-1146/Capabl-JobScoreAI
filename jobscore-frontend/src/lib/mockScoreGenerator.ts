/**
 * Generates a deterministic, realistic ScoreResult from any URL.
 * Same URL → same score every time. Different URL → different score.
 * Simulates what the real backend would return.
 */
import type { ScoreResult, Signal, QuickStat, SimilarRole, ScoreBand, SignalTone, SignalTrend, JobSource } from '@/types/domain'
import { getBand } from '@/lib/scoreBand'

function hashUrl(url: string): number {
  let h = 2166136261
  for (let i = 0; i < url.length; i++) {
    h ^= url.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h)
}

function seededRand(seed: number, min: number, max: number): number {
  const x = Math.sin(seed) * 10000
  return min + (x - Math.floor(x)) * (max - min)
}

function parseSource(url: string): string {
  const u = url.toLowerCase()
  if (u.includes('linkedin')) return 'LinkedIn'
  if (u.includes('greenhouse')) return 'Greenhouse'
  if (u.includes('lever')) return 'Lever'
  if (u.includes('indeed')) return 'Indeed'
  return 'Generic'
}

function parseCompany(url: string): string {
  try {
    const u = url.toLowerCase()
    // greenhouse: boards.greenhouse.io/<company>/jobs/<id>
    const ghMatch = u.match(/greenhouse\.io\/([^/]+)/)
    if (ghMatch) return ghMatch[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    // lever: jobs.lever.co/<company>
    const lvMatch = u.match(/lever\.co\/([^/]+)/)
    if (lvMatch) return lvMatch[1].replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
    // fallback: hostname
    const hostname = new URL(url.startsWith('http') ? url : 'https://' + url).hostname
    return hostname.replace('www.', '').split('.')[0].replace(/\b\w/g, c => c.toUpperCase())
  } catch {
    return 'Unknown Company'
  }
}

function parseTitle(url: string): string {
  const u = url.toLowerCase()
  const keywords = ['engineer', 'developer', 'designer', 'manager', 'analyst', 'scientist', 'lead', 'director']
  for (const kw of keywords) {
    if (u.includes(kw)) {
      const parts = u.split(/[-_/]/).filter(p => p.length > 2)
      const relevant = parts.filter(p => ['senior', 'sr', 'staff', 'principal', 'junior', 'jr', 'lead', kw].includes(p))
      if (relevant.length) return relevant.map(p => p.replace(/\b\w/g, c => c.toUpperCase())).join(' ') + ' Engineer'
    }
  }
  return 'Software Engineer'
}

export function generateScoreResult(url: string): ScoreResult & { jobTitle: string; company: string; source: string } {
  const seed = hashUrl(url)
  const score = Math.round(seededRand(seed, 15, 96))
  const band = getBand(score) as ScoreBand

  const daysOpen = Math.round(seededRand(seed + 1, 3, 120))
  const applicants = Math.round(seededRand(seed + 2, 80, 3000))
  const churnPct = Math.round(seededRand(seed + 3, 2, 35))
  const hmDaysInactive = Math.round(seededRand(seed + 4, 0, 45))
  const fillMonths = Math.round(seededRand(seed + 5, 1, 20))
  const repostCount = Math.round(seededRand(seed + 6, 0, 4))
  const glassdoorScore = Math.round(seededRand(seed + 7, 1.8, 4.9) * 10) / 10
  const compDrift = Math.round(seededRand(seed + 8, -22, 18))
  const reqCount = Math.round(seededRand(seed + 9, 12, 80))
  const commitVelocity = Math.round(seededRand(seed + 10, 0.4, 5.5) * 10) / 10

  const tone = (v: boolean, warn?: boolean): SignalTone =>
    v ? 'positive' : warn ? 'warn' : 'danger'

  const signals: Signal[] = [
    {
      name: 'Glassdoor Sentiment',
      value: `${glassdoorScore} / 5`,
      weight: 0.10,
      normalized: (glassdoorScore - 1) / 4,
      trend: glassdoorScore > 3.8 ? 'up' : 'down' as SignalTrend,
      tone: tone(glassdoorScore >= 3.8, glassdoorScore >= 3.2),
      explanation: glassdoorScore >= 3.8
        ? `Strong review score of ${glassdoorScore}/5 — positive employee sentiment trend.`
        : `Review score of ${glassdoorScore}/5 and declining — below the threshold associated with high attrition.`,
      dataPoints: [`${Math.round(seededRand(seed + 20, 40, 300))} reviews analyzed`, `Management score: ${Math.round(seededRand(seed + 21, 1.5, 4.8) * 10) / 10}/5`],
    },
    {
      name: 'Eng. Team Churn',
      value: `${churnPct}%`,
      weight: 0.12,
      normalized: Math.max(0, 1 - churnPct / 30),
      trend: churnPct > 15 ? 'up' : 'flat' as SignalTrend,
      tone: tone(churnPct < 9, churnPct < 15),
      explanation: churnPct < 9
        ? `Team churn at ${churnPct}% — well below the 9% industry benchmark. Stable team.`
        : `Engineering team churn at ${churnPct}% — ${(churnPct / 9).toFixed(1)}× the industry benchmark of ~9%.`,
      dataPoints: [`Churn rate: ${churnPct}%`, 'Industry benchmark: ~9%', `Avg tenure: ${Math.round(seededRand(seed + 22, 8, 36))} months`],
    },
    {
      name: 'GitHub Velocity',
      value: `${commitVelocity} commits/eng/day`,
      weight: 0.06,
      normalized: Math.min(1, commitVelocity / 4),
      trend: commitVelocity > 3 ? 'up' : commitVelocity < 1.5 ? 'down' : 'flat' as SignalTrend,
      tone: tone(commitVelocity >= 3, commitVelocity >= 1.5),
      explanation: commitVelocity >= 3
        ? `High commit velocity of ${commitVelocity}/eng/day — active, engaged engineering team.`
        : `Commit velocity of ${commitVelocity}/eng/day is below median for teams of this size.`,
      dataPoints: [`Public repos analyzed: ${Math.round(seededRand(seed + 23, 2, 8))}`, `Commits sampled: ${Math.round(seededRand(seed + 24, 20, 120))}`],
    },
    {
      name: 'Compensation Drift',
      value: `${compDrift >= 0 ? '+' : ''}${compDrift}% vs market`,
      weight: 0.10,
      normalized: Math.max(0, Math.min(1, (compDrift + 20) / 40)),
      trend: compDrift > 5 ? 'up' : compDrift < -5 ? 'down' : 'flat' as SignalTrend,
      tone: tone(compDrift >= 0, compDrift >= -10),
      explanation: compDrift >= 0
        ? `Posted salary is ${compDrift}% above market median — competitive offer.`
        : `Posted salary is ${Math.abs(compDrift)}% below market median — likely to cause offer-stage drop-offs.`,
      dataPoints: [`Market median: $${Math.round(seededRand(seed + 25, 120, 220))}K`, `Drift: ${compDrift >= 0 ? '+' : ''}${compDrift}%`],
    },
    {
      name: 'Posting Age & Re-posts',
      value: `${daysOpen}d open, ${repostCount} re-post${repostCount !== 1 ? 's' : ''}`,
      weight: 0.10,
      normalized: Math.max(0, 1 - daysOpen / 90) * Math.max(0, 1 - repostCount * 0.3),
      trend: daysOpen > 45 || repostCount > 1 ? 'up' : 'flat' as SignalTrend,
      tone: tone(daysOpen < 30 && repostCount === 0, daysOpen < 60 && repostCount < 2),
      explanation: daysOpen < 30 && repostCount === 0
        ? `Fresh posting at ${daysOpen} days with no re-post history — active, genuine search.`
        : `Posting is ${daysOpen} days old with ${repostCount} re-post${repostCount !== 1 ? 's' : ''} — ${repostCount >= 2 ? 'strong ghost-job signal' : 'worth monitoring'}.`,
      dataPoints: [`First posted: ${daysOpen} days ago`, `Re-posts: ${repostCount}`, 'Threshold for concern: 45 days'],
    },
    {
      name: 'JD Quality / Requirements',
      value: reqCount <= 30 ? `Balanced (${reqCount} req.)` : `Inflated (${reqCount} req.)`,
      weight: 0.08,
      normalized: Math.max(0, 1 - Math.max(0, (reqCount - 28) / 28) * 0.7),
      trend: 'flat',
      tone: tone(reqCount <= 30, reqCount <= 50),
      explanation: reqCount <= 30
        ? `JD requirements are clear and proportionate (${reqCount} listed — in line with median for this level).`
        : `JD contains ${reqCount} listed requirements — ${(reqCount / 28).toFixed(1)}× the median for similar roles. High boilerplate density.`,
      dataPoints: [`Requirements listed: ${reqCount}`, 'Median for level: 28', `Boilerplate phrases: ${Math.round(seededRand(seed + 26, 0, 14))}`],
    },
    {
      name: 'Fill Rate History',
      value: `${fillMonths}mo avg`,
      weight: 0.10,
      normalized: Math.max(0, 1 - (fillMonths - 1) / 11),
      trend: fillMonths > 6 ? 'up' : 'flat' as SignalTrend,
      tone: tone(fillMonths <= 3, fillMonths <= 6),
      explanation: fillMonths <= 3
        ? `Average fill time ${fillMonths} months — fast decision cycle.`
        : `Historical average fill time is ${fillMonths} months for similar roles at this company — ${fillMonths > 10 ? 'suggests the role may never close' : 'slightly above market'}.`,
      dataPoints: [`Historical postings analyzed: ${Math.round(seededRand(seed + 27, 3, 10))}`, `Avg fill: ${fillMonths} months`],
    },
    {
      name: 'Hiring Manager Activity',
      value: hmDaysInactive < 7 ? 'Active' : `Inactive ${hmDaysInactive}d`,
      weight: 0.08,
      normalized: Math.max(0, 1 - hmDaysInactive / 60),
      trend: hmDaysInactive > 14 ? 'down' : 'flat' as SignalTrend,
      tone: tone(hmDaysInactive < 7, hmDaysInactive < 21),
      explanation: hmDaysInactive < 7
        ? `Hiring manager active within the past ${hmDaysInactive === 0 ? 'day' : `${hmDaysInactive} days`} — engaged search.`
        : `Hiring manager has not been active in ${hmDaysInactive} days — unusual for an active search.`,
    },
    {
      name: 'Application Volume',
      value: `~${applicants.toLocaleString()} applicants`,
      weight: 0.06,
      normalized: Math.max(0, 1 - applicants / 2000),
      trend: applicants > 1000 ? 'up' : 'flat' as SignalTrend,
      tone: tone(applicants < 500, applicants < 1200),
      explanation: applicants < 500
        ? `Estimated ${applicants.toLocaleString()} applicants — healthy, manageable competition.`
        : `Estimated ${applicants.toLocaleString()} applicants — ${applicants > 1500 ? 'very high competition reduces ROI of applying' : 'high competition'}.`,
    },
    {
      name: 'Reposting Pattern',
      value: repostCount === 0 ? 'First listing' : `${repostCount} re-posts`,
      weight: 0.10,
      normalized: Math.max(0, 1 - repostCount * 0.35),
      trend: repostCount > 1 ? 'up' : 'flat' as SignalTrend,
      tone: tone(repostCount === 0, repostCount < 2),
      explanation: repostCount === 0
        ? 'No re-post history detected — first-time listing.'
        : `This posting has been re-published ${repostCount} times — indicates the role is never filled or perpetually open.`,
    },
    {
      name: 'Candidate Verification',
      value: 'Company Verified',
      weight: 0.04,
      normalized: 0.9,
      trend: 'flat',
      tone: 'positive',
      explanation: 'Company registration verified — this is a real posting, not a scam.',
    },
    {
      name: 'Req. Status',
      value: repostCount > 1 ? 'Re-posted' : 'Active',
      weight: 0.06,
      normalized: repostCount > 1 ? 0.35 : 0.88,
      trend: 'flat',
      tone: tone(repostCount === 0, repostCount < 2),
      explanation: repostCount === 0
        ? 'Requisition is active with no re-post history — legitimate open role.'
        : `Requisition re-posted ${repostCount} times — perpetual posting risk.`,
    },
  ]

  const redFlags = signals.filter(s => s.tone === 'danger').map(s => {
    const sentences: Record<string, string> = {
      'Eng. Team Churn': `Engineering team churn at ${churnPct}% — ${(churnPct / 9).toFixed(1)}× industry benchmark`,
      'Compensation Drift': `Salary ${Math.abs(compDrift)}% below market median — offer-stage drop-off risk`,
      'Posting Age & Re-posts': `Posting live ${daysOpen} days with ${repostCount} re-posts — ghost-job signal`,
      'Fill Rate History': `Average fill time ${fillMonths} months — role may never close`,
      'Glassdoor Sentiment': `Glassdoor score ${glassdoorScore}/5 and declining — elevated attrition risk`,
      'Hiring Manager Activity': `Hiring manager inactive for ${hmDaysInactive} days — disengaged search`,
      'JD Quality / Requirements': `${reqCount} requirements listed — ${(reqCount / 28).toFixed(1)}× the median`,
    }
    return sentences[s.name] || s.explanation.split('.')[0]
  })

  const quickStats: QuickStat[] = [
    { icon: 'clock', value: `${daysOpen}d`, label: 'Days Open', sub: daysOpen > 45 ? 'Unusually long' : 'Fresh posting', tone: daysOpen > 45 ? 'danger' : daysOpen > 25 ? 'warn' : 'positive' },
    { icon: 'users', value: applicants > 1000 ? `${(applicants / 1000).toFixed(1)}K` : `${applicants}`, label: 'Est. Applications', sub: applicants > 1500 ? 'Very high competition' : applicants > 500 ? 'High competition' : 'Manageable', tone: applicants > 1500 ? 'danger' : applicants > 500 ? 'warn' : 'positive' },
    { icon: 'activity', value: churnPct > 15 ? 'Low' : churnPct > 9 ? 'Medium' : 'High', label: 'Team Activity', sub: `${commitVelocity} commits/eng/day`, tone: churnPct > 15 ? 'danger' : churnPct > 9 ? 'warn' : 'positive' },
    { icon: 'user-check', value: hmDaysInactive < 7 ? 'Active' : 'Inactive', label: 'Hiring Manager', sub: `Last seen ${hmDaysInactive === 0 ? 'today' : `${hmDaysInactive}d ago`}`, tone: hmDaysInactive < 7 ? 'positive' : hmDaysInactive < 21 ? 'warn' : 'danger' },
    { icon: 'timer', value: `${fillMonths}mo`, label: 'Avg Fill Rate', sub: 'Similar roles at co.', tone: fillMonths <= 3 ? 'positive' : fillMonths <= 6 ? 'warn' : 'danger' },
    { icon: 'file-text', value: repostCount > 0 ? `Re-posted ${repostCount}×` : 'Active', label: 'Req. Status', sub: repostCount > 0 ? 'Perpetual risk' : 'First listing', tone: repostCount === 0 ? 'positive' : repostCount < 2 ? 'warn' : 'danger' },
  ]

  const warnings = signals.filter(s => s.tone === 'warn').length
  const positives = signals.filter(s => s.tone === 'positive').length
  const confidence = 0.78 + seededRand(seed + 30, 0, 0.18)

  const SIMILAR: SimilarRole[] = [
    { id: 'sim1', title: 'Senior Backend Engineer', company: 'Linear', source: 'Greenhouse' as JobSource, score: 91, band: 'worth-applying' as ScoreBand, status: 'Worth Applying', url: '#' },
    { id: 'sim2', title: 'Staff Software Engineer', company: 'Vercel', source: 'Greenhouse' as JobSource, score: 88, band: 'worth-applying' as ScoreBand, status: 'Worth Applying', url: '#' },
    { id: 'sim3', title: 'Software Engineer III', company: 'Figma', source: 'Greenhouse' as JobSource, score: 74, band: 'caution' as ScoreBand, status: 'Proceed with Caution', url: '#' },
    { id: 'sim4', title: 'Sr. SWE — Infrastructure', company: 'Stripe', source: 'Greenhouse' as JobSource, score: 85, band: 'worth-applying' as ScoreBand, status: 'Worth Applying', url: '#' },
  ].filter(r => r.score !== score)

  const bandLabel = { 'worth-applying': 'High confidence', caution: 'Moderate confidence', danger: 'Low confidence' }[band]
  const verdict = band === 'worth-applying'
    ? `${bandLabel} posting — strong team health, competitive compensation, and fast fill history. Score: ${score}/100.`
    : band === 'caution'
    ? `${bandLabel} — ${redFlags.length} flag${redFlags.length !== 1 ? 's' : ''} detected. Review the signal breakdown carefully before applying.`
    : `${bandLabel} posting — ${redFlags.length} critical red flag${redFlags.length !== 1 ? 's' : ''} detected. Primary concern: ${redFlags[0] ?? 'multiple negative signals'}.`

  return {
    score,
    band,
    verdict,
    summary: { redFlags: redFlags.length, warnings, positives },
    confidence: Math.round(confidence * 100) / 100,
    quickStats,
    signals,
    redFlags,
    similar: SIMILAR,
    dataPointCount: Math.round(seededRand(seed + 31, 12, 24)),
    sourceCount: Math.round(seededRand(seed + 32, 5, 10)),
    jobTitle: parseTitle(url),
    company: parseCompany(url),
    source: parseSource(url),
  }
}
