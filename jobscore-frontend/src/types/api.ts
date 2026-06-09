import { z } from 'zod'

export const ScoreBandSchema = z.enum(['worth-applying', 'caution', 'danger'])
export const SignalToneSchema = z.enum(['positive', 'warn', 'danger', 'neutral'])
export const SignalTrendSchema = z.enum(['up', 'down', 'flat'])
export const AnalysisStatusSchema = z.enum(['scored', 'saved', 'applied', 'interviewing', 'skipped'])
export const JobSourceSchema = z.enum(['LinkedIn', 'Indeed', 'Greenhouse', 'Lever', 'Generic'])

export const QuickStatSchema = z.object({
  icon: z.string(),
  value: z.string(),
  label: z.string(),
  sub: z.string(),
  tone: SignalToneSchema,
})

export const SignalSchema = z.object({
  name: z.string(),
  value: z.string(),
  weight: z.number(),
  normalized: z.number(),
  trend: SignalTrendSchema,
  tone: SignalToneSchema,
  explanation: z.string(),
  dataPoints: z.array(z.string()).optional(),
})

export const SimilarRoleSchema = z.object({
  id: z.string(),
  title: z.string(),
  company: z.string(),
  source: JobSourceSchema,
  score: z.number(),
  band: ScoreBandSchema,
  status: z.string(),
  url: z.string(),
})

export const ScoreResultSchema = z.object({
  score: z.number(),
  band: ScoreBandSchema,
  verdict: z.string(),
  summary: z.object({
    redFlags: z.number(),
    warnings: z.number(),
    positives: z.number(),
  }),
  confidence: z.number(),
  quickStats: z.array(QuickStatSchema),
  signals: z.array(SignalSchema),
  redFlags: z.array(z.string()),
  similar: z.array(SimilarRoleSchema),
  dataPointCount: z.number(),
  sourceCount: z.number(),
})

export const ScoreTaskResponseSchema = z.object({
  taskId: z.string().optional(),
  status: z.enum(['pending', 'processing', 'completed', 'failed']).optional(),
  progress: z.number().optional(),
  result: ScoreResultSchema.optional(),
})

export const AnalysisSchema = z.object({
  id: z.string(),
  jobTitle: z.string(),
  company: z.string(),
  source: JobSourceSchema,
  score: z.number(),
  band: ScoreBandSchema,
  daysOpen: z.number(),
  redFlags: z.number(),
  status: AnalysisStatusSchema,
  analyzedAt: z.string(),
  url: z.string(),
})

export const HistoryResponseSchema = z.object({
  items: z.array(AnalysisSchema),
  total: z.number(),
  page: z.number(),
})

export type ScoreTaskResponse = z.infer<typeof ScoreTaskResponseSchema>
export type AnalysisItem = z.infer<typeof AnalysisSchema>
