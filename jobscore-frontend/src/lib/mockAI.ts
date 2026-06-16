/**
 * Deterministic mock AI responses for frontend demo mode (VITE_USE_MOCK=true).
 * Same score + band → same content every time.
 */
import type { ScoreResult } from '@/types/domain'

function seeded(seed: number, min: number, max: number) {
  const x = Math.sin(seed + 9999) * 10000
  return Math.floor(min + (x - Math.floor(x)) * (max - min + 1))
}

export interface AgentStep {
  type: 'planning' | 'tool_call' | 'tool_result' | 'writing'
  label: string
  detail?: string
}

export function getMockResumeMatchText(result: ScoreResult, fileName: string): string {
  const { score, band, signals } = result
  const matchScore = Math.round(score * 0.85 + seeded(score, -5, 8))
  const dangerSignals = signals.filter(s => s.tone === 'danger').map(s => s.name)
  const goodSignals = signals.filter(s => s.tone === 'positive').map(s => s.name)

  const skills = [
    ['Python', 'TypeScript', 'System Design', 'REST APIs'],
    ['React', 'Node.js', 'PostgreSQL', 'Docker'],
    ['Go', 'Kubernetes', 'gRPC', 'Redis'],
  ][seeded(score, 0, 2)]

  const gaps = dangerSignals.length > 0
    ? dangerSignals.slice(0, 2).map(s => `Address the ${s} concern in your cover letter`)
    : ['Quantify more of your impact metrics in résumé', 'Add a technical portfolio or GitHub link']

  const strategy = {
    'worth-applying': `Lead with your strongest technical wins. This role has a healthy team environment (score ${score}/100) — show you're a long-term fit, not just a quick hire. Reference the company's GitHub velocity in your cover letter.`,
    caution: `This posting has mixed signals (score ${score}/100). Apply, but be selective — prepare pointed questions about team stability and why the role has been open. Your résumé is ${matchScore}% aligned; strengthen the gaps before submitting.`,
    danger: `Tread carefully (score ${score}/100). If you decide to apply, emphasize concrete deliverables over titles. The ${dangerSignals[0] ?? 'team health'} signal is a real concern — probe it on the first call before investing further.`,
  }[band]

  return `## Match Score: ${matchScore}/100

## Skill Alignment
✓ ${skills[0]} — Strong match  Reason: Mentioned prominently in résumé; aligns with JD requirement
✓ ${skills[1]} — Strong match  Reason: 3+ years inferred from project history
⚠ ${skills[2]} — Partial match  Reason: Listed in résumé but no production evidence vs JD requirement
✗ ${skills[3]} — Gap identified  Reason: Required in JD; not mentioned in résumé from ${fileName}

## Gap Analysis
1. **${skills[3]} experience** — JD lists this as required; add any coursework or side-project usage
2. ${gaps[0]}
3. Tailor your summary to mention ${goodSignals[0] ?? 'team collaboration'} experience explicitly

## Application Strategy
${strategy}`
}

export function getMockCoachSteps(result: ScoreResult, company: string): AgentStep[] {
  const { band, signals } = result
  const dangerSignals = signals.filter(s => s.tone === 'danger').map(s => s.name)
  const topConcern = dangerSignals[0] ?? signals.filter(s => s.tone === 'warn')[0]?.name ?? 'application volume'

  return [
    { type: 'planning', label: 'Planning analysis', detail: `Reviewing ${signals.length} signals in priority order` },
    { type: 'tool_call', label: 'analyze_red_flags', detail: `Signals: ${dangerSignals.slice(0, 3).join(', ') || 'none'}` },
    { type: 'tool_result', label: 'Red flags ranked', detail: `${dangerSignals.length} critical, ${signals.filter(s => s.tone === 'warn').length} warnings` },
    { type: 'tool_call', label: 'generate_interview_questions', detail: `Concern: ${topConcern}` },
    { type: 'tool_result', label: 'Interview strategy ready', detail: '3 smart questions generated' },
    { type: 'tool_call', label: 'build_cover_letter_hooks', detail: `${company} / ${band}` },
    { type: 'tool_result', label: 'Cover letter hooks ready', detail: '3 specific talking points' },
    { type: 'writing', label: 'Writing coaching report', detail: 'Synthesizing findings...' },
  ]
}

export function getMockCoachText(result: ScoreResult, company: string, jobTitle: string): string {
  const { score, band, signals, redFlags } = result
  const dangerSignals = signals.filter(s => s.tone === 'danger').map(s => s.name)
  const topConcern = dangerSignals[0] ?? 'application volume'

  const shouldApply = {
    'worth-applying': `**Yes — strong apply.** This posting scores ${score}/100, placing it in the top tier. The team health signals are positive, compensation is competitive, and the hiring manager is active. Don't overthink it.`,
    caution: `**Conditionally — proceed with information.** Score of ${score}/100 means this is a mixed bag. Apply if the role is a strong career fit, but protect your time by getting answers to the questions below before writing a cover letter.`,
    danger: `**Caution — invest time only if this is your ideal role.** At ${score}/100, multiple red flags suggest this posting may be a ghost job or a team in distress. If you apply, set a hard timeline: if you don't get a real first-round response in 10 business days, move on.`,
  }[band]

  const strategy = {
    'worth-applying': `Move fast — this role is genuinely strong. Submit within 48 hours. Tailor your cover letter to ${company}'s specific tech challenges (their GitHub shows active velocity). Request a hiring manager call early, not just an HR screen.`,
    caution: `Apply, then immediately schedule a discovery call to validate the role is real and funded. Use the interview questions below as your filter. If they can't answer the team stability questions clearly, withdraw.`,
    danger: `If you proceed, treat the first call as YOUR interview of them. The ${redFlags[0] ?? topConcern} is a serious signal. Ask directly: "This role has been open for a while — what has made it difficult to fill?" Their answer will tell you everything.`,
  }[band]

  const questions = [
    `How has the ${jobTitle.toLowerCase().includes('eng') ? 'engineering' : 'product'} team evolved over the last 12 months?`,
    `What does success look like in the first 90 days, specifically around ${topConcern}?`,
    `How does leadership handle the kind of challenges that ${dangerSignals[0] ?? 'scaling issues'} can bring?`,
  ]

  const hooks = {
    'worth-applying': [
      `Open with a specific reference to ${company}'s recent work — shows genuine research.`,
      `Highlight one past achievement that mirrors their current velocity (quantified impact).`,
      `Close with a question about their roadmap — positions you as a strategic thinker.`,
    ],
    caution: [
      `Acknowledge you've researched ${company} beyond the job description.`,
      `Lead with adaptability and ownership — signals you won't need handholding in a murky environment.`,
      `Include a brief 30/60/90 plan — shows you've thought about the role seriously.`,
    ],
    danger: [
      `Lead with concrete deliverables: "$X revenue" or "reduced latency by Y%" — not job titles.`,
      `Show you've done due diligence and are asking hard questions (it's a differentiator).`,
      `Keep it short — a long cover letter for a low-confidence posting signals naivety.`,
    ],
  }[band]

  return `## Should You Apply?
${shouldApply}

## Your Application Strategy
${strategy}

## Smart Questions to Ask in Your First Call
1. ${questions[0]}
2. ${questions[1]}
3. ${questions[2]}

## Cover Letter Hooks
• ${hooks[0]}
• ${hooks[1]}
• ${hooks[2]}`
}
