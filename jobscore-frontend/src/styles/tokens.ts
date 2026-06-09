export const colors = {
  accent: '#34D399',
  accentDark: '#10B981',
  warn: '#FBBF24',
  danger: '#F43F5E',
  info: '#60A5FA',
  textPrimary: '#E7ECF3',
  textMuted: '#8A94A6',
  bgBase: '#0A0E14',
  bgSurface: '#11161F',
  bgElevated: '#161C27',
  borderSubtle: '#1F2630',
} as const

export const bandColor = {
  'worth-applying': colors.accent,
  caution: colors.warn,
  danger: colors.danger,
} as const
