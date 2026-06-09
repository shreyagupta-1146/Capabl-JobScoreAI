export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(new Date(iso))
}

export function formatRelative(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime()
  const days = Math.floor(diff / 86400000)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days < 30) return `${days}d ago`
  const months = Math.floor(days / 30)
  return `${months}mo ago`
}

export function formatPercent(n: number): string {
  return `${Math.round(n * 100)}%`
}

export function formatCompact(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}

export function truncateUrl(url: string, maxLen = 50): string {
  try {
    const u = new URL(url)
    const short = u.hostname + u.pathname
    return short.length > maxLen ? short.slice(0, maxLen) + '…' : short
  } catch {
    return url.length > maxLen ? url.slice(0, maxLen) + '…' : url
  }
}
