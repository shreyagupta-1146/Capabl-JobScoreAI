import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell, ResponsiveContainer } from 'recharts'
import { colors, bandColor } from '@/styles/tokens'
import type { DistributionPoint } from '@/types/domain'

export function DistributionChart({ data }: { data: DistributionPoint[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={colors.borderSubtle} vertical={false} />
        <XAxis
          dataKey="range"
          tick={{ fill: colors.textMuted, fontSize: 11, fontFamily: 'JetBrains Mono' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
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
          cursor={{ fill: 'rgba(255,255,255,0.03)' }}
        />
        <Bar dataKey="count" radius={[4, 4, 0, 0]} name="Postings">
          {data.map((entry, i) => (
            <Cell key={i} fill={bandColor[entry.band]} fillOpacity={0.7} />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  )
}
