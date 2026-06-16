import type { Analysis, ScoreResult } from '@/types/domain'

const HISTORY_KEY = 'jobscore_history'
const AUTH_KEY = 'jobscore_auth'

export interface StoredAuth {
  email: string
  name: string
}

export function getStoredAuth(): StoredAuth | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    return raw ? (JSON.parse(raw) as StoredAuth) : null
  } catch { return null }
}

export function setStoredAuth(auth: StoredAuth): void {
  localStorage.setItem(AUTH_KEY, JSON.stringify(auth))
}

export function clearStoredAuth(): void {
  localStorage.removeItem(AUTH_KEY)
}

export function getStoredHistory(): Analysis[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY)
    return raw ? (JSON.parse(raw) as Analysis[]) : []
  } catch { return [] }
}

export function addToHistory(item: Analysis): void {
  const history = getStoredHistory()
  const deduped = history.filter(h => h.url !== item.url)
  localStorage.setItem(HISTORY_KEY, JSON.stringify([item, ...deduped].slice(0, 200)))
}

const RESULTS_KEY = 'jobscore_results'

// In-memory cache so client-side navigation after scoring always finds the result
// even if localStorage serialisation fails or is slow.
const memCache: Record<string, ScoreResult> = {}

export function saveResult(id: string, result: ScoreResult): void {
  memCache[id] = result
  try {
    const raw = localStorage.getItem(RESULTS_KEY)
    const store: Record<string, ScoreResult> = raw ? JSON.parse(raw) : {}
    store[id] = result
    // Keep only last 50 results to bound localStorage size
    const keys = Object.keys(store)
    if (keys.length > 50) delete store[keys[0]]
    localStorage.setItem(RESULTS_KEY, JSON.stringify(store))
  } catch (err) {
    console.warn('[saveResult] localStorage write failed:', err)
  }
}

export function getResult(id: string): ScoreResult | null {
  if (memCache[id]) return memCache[id]
  try {
    const raw = localStorage.getItem(RESULTS_KEY)
    if (!raw) return null
    const store: Record<string, ScoreResult> = JSON.parse(raw)
    return store[id] ?? null
  } catch { return null }
}
