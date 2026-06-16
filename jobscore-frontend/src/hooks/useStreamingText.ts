import { useState, useEffect, useRef, useCallback } from 'react'

export function useStreamingText(speedMs = 10) {
  const [displayed, setDisplayed] = useState('')
  const [streaming, setStreaming] = useState(false)
  const [done, setDone] = useState(false)
  const queueRef = useRef<string>('')
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopTimer = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
  }

  const startStreaming = useCallback((fullText: string) => {
    stopTimer()
    setDisplayed('')
    setDone(false)
    setStreaming(true)
    queueRef.current = fullText
    let pos = 0

    timerRef.current = setInterval(() => {
      const chunk = queueRef.current.slice(pos, pos + 4)
      if (!chunk) {
        stopTimer()
        setStreaming(false)
        setDone(true)
        return
      }
      setDisplayed(prev => prev + chunk)
      pos += 4
    }, speedMs)
  }, [speedMs])

  const append = useCallback((text: string) => {
    queueRef.current += text
  }, [])

  const reset = useCallback(() => {
    stopTimer()
    setDisplayed('')
    setStreaming(false)
    setDone(false)
    queueRef.current = ''
  }, [])

  useEffect(() => () => stopTimer(), [])

  return { displayed, streaming, done, startStreaming, append, reset }
}
