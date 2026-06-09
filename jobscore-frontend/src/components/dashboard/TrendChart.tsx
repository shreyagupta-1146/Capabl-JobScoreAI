import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { colors } from '@/styles/tokens'
import type { TrendPoint } from '@/types/domain'

export function TrendChart({ data }: { data: TrendPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={colors.accent} stopOpacity={0.18} />
            <stop offset="95%" stopColor={colors.accent} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke={colors.borderSubtle} />
        <XAxis
          dataKey="date"
          tick={{ fill: colors.textMuted, fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: colors.textMuted, fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip
          contentStyle={{
            background: colors.bgElevated,
            border: `1px solid ${colors.borderSubtle}`,
            borderRadius: 12,
            color: colors.textPrimary,
            fontFamily: 'Satoshi, sans-serif',
            fontSize: 12,
          }}
          labelStyle={{ color: colors.textMuted }}
        />
        <Area
          type="monotone"
          dataKey="score"
          stroke={colors.accent}
          strokeWidth={2}
          fill="url(#scoreGrad)"
          dot={{ fill: colors.accent, r: 3, strokeWidth: 0 }}
          activeDot={{ r: 5, fill: colors.accent }}
          name="Avg Score"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
