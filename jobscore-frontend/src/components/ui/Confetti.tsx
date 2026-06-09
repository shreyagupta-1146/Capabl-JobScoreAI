import { useEffect, useRef } from 'react'

export function Confetti({ trigger }: { trigger: boolean }) {
  const ran = useRef(false)

  useEffect(() => {
    if (!trigger || ran.current) return
    ran.current = true

    const canvas = document.createElement('canvas')
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:9999'
    document.body.appendChild(canvas)
    const ctx = canvas.getContext('2d')!
    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const particles = Array.from({ length: 120 }, () => ({
      x: Math.random() * canvas.width,
      y: -20,
      vx: (Math.random() - 0.5) * 4,
      vy: Math.random() * 3 + 2,
      color: ['#34D399', '#10B981', '#FBBF24', '#60A5FA', '#E7ECF3'][Math.floor(Math.random() * 5)],
      r: Math.random() * 5 + 3,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 8,
    }))

    let frame = 0
    const MAX = 120

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      particles.forEach(p => {
        p.x += p.vx
        p.y += p.vy
        p.vy += 0.06
        p.rot += p.vrot
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.rotate((p.rot * Math.PI) / 180)
        ctx.fillStyle = p.color
        ctx.globalAlpha = Math.max(0, 1 - frame / MAX)
        ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 2.5)
        ctx.restore()
      })
      frame++
      if (frame < MAX) requestAnimationFrame(draw)
      else document.body.removeChild(canvas)
    }

    requestAnimationFrame(draw)
  }, [trigger])

  return null
}
