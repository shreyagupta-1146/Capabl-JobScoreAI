import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { getBandColor } from '@/lib/scoreBand'
import type { ScoreBand } from '@/types/domain'

interface Props {
  score: number
  band: ScoreBand
  size?: number
}

export function ScoreGauge({ score, band, size = 180 }: Props) {
  const [displayed, setDisplayed] = useState(0)
  const color = getBandColor(band)
  const r = (size / 2) - 14
  const circumference = 2 * Math.PI * r
  // Arc spans 270 degrees (from 135° to 405°), starting bottom-left
  const arcLength = circumference * 0.75
  const dashOffset = arcLength - (arcLength * displayed) / 100

  useEffect(() => {
    let frame: number
    let start: number | null = null
    const duration = 1200

    const animate = (ts: number) => {
      if (!start) start = ts
      const progress = Math.min((ts - start) / duration, 1)
      const ease = 1 - Math.pow(1 - progress, 3)
      setDisplayed(Math.round(ease * score))
      if (progress < 1) frame = requestAnimationFrame(animate)
    }
    frame = requestAnimationFrame(animate)
    return () => cancelAnimationFrame(frame)
  }, [score])

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(135deg)' }}>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#1F2630"
          strokeWidth="10"
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          strokeLinecap="round"
        />
        {/* Fill */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={`${arcLength} ${circumference - arcLength}`}
          strokeDashoffset={dashOffset}
          strokeLinecap="round"
          style={{ transition: 'none', filter: `drop-shadow(0 0 6px ${color}60)` }}
        />
      </svg>
      {/* Center number */}
      <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ transform: 'none' }}>
        <motion.span
          className="font-display font-bold leading-none"
          style={{ fontSize: size * 0.22, color }}
        >
          {displayed}
        </motion.span>
        <span className="font-mono text-text-muted mt-1" style={{ fontSize: size * 0.07 }}>
          out of 100
        </span>
      </div>
    </div>
  )
}
