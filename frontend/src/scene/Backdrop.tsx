import { useEffect, useRef } from 'react'
import { useTheme } from '@/context/theme'

/**
 * The fixed full-viewport canvas behind every section — it *is* the page
 * background, which is why sections never set one of their own.
 *
 * Deliberately quiet: a pre-rendered nebula wash and a sparse, static
 * starfield in dark mode, a soft daylight gradient in light mode. Nothing
 * animates on its own. The only motion is a gentle parallax that follows
 * the scroll, and the canvas only redraws when the scroll position, the
 * viewport size or the theme actually changes — there is no idle loop.
 */
export default function Backdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const light = theme === 'light'

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    type Star = { x: number; y: number; z: number; a: number; c: string }
    let W = 0
    let H = 0
    let stars: Star[] = []
    let nebula: HTMLCanvasElement | null = null

    const build = () => {
      const dpr = Math.min(window.innerWidth < 820 ? 1.5 : 2, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (light) return

      // Laid out over two viewport heights and wrapped, so the field keeps
      // scrolling past without allocating anything per scroll.
      const tints = ['236,238,243', '236,238,243', '236,238,243', '196,212,255', '255,224,200']
      stars = Array.from({ length: Math.round((W * H) / 5200) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H * 2,
        z: 0.25 + Math.random() * 0.75,
        a: 0.12 + Math.random() * 0.45,
        c: tints[Math.floor(Math.random() * tints.length)],
      }))

      // A faint colour wash, painted once and tiled.
      const nb = document.createElement('canvas')
      nb.width = W
      nb.height = H * 2
      const ng = nb.getContext('2d')
      if (ng) {
        const blobs: [number, number, string, number][] = [
          [0.15, 0.15, '90,90,210', 0.4],
          [0.85, 0.4, '40,110,220', 0.35],
          [0.7, 1.2, '224,112,63', 0.18],
          [0.2, 1.5, '60,140,200', 0.25],
        ]
        for (const [x, y, c, a] of blobs) {
          const r = Math.max(W, H) * 0.5
          const gr = ng.createRadialGradient(x * W, y * H, 0, x * W, y * H, r)
          gr.addColorStop(0, `rgba(${c},${a * 0.3})`)
          gr.addColorStop(0.5, `rgba(${c},${a * 0.08})`)
          gr.addColorStop(1, `rgba(${c},0)`)
          ng.fillStyle = gr
          ng.fillRect(0, 0, nb.width, nb.height)
        }
      }
      nebula = nb
    }

    const draw = () => {
      const sy = reduced ? 0 : window.scrollY
      ctx.clearRect(0, 0, W, H)

      if (light) {
        const g = ctx.createLinearGradient(0, 0, 0, H)
        g.addColorStop(0, '#E6EDF6')
        g.addColorStop(0.6, '#F1F5FA')
        g.addColorStop(1, '#F5F3F0')
        ctx.fillStyle = g
        ctx.fillRect(0, 0, W, H)
        const glow = ctx.createRadialGradient(W * 0.85, 0, 0, W * 0.85, 0, Math.max(W, H) * 0.6)
        glow.addColorStop(0, 'rgba(201,83,30,0.07)')
        glow.addColorStop(1, 'rgba(201,83,30,0)')
        ctx.fillStyle = glow
        ctx.fillRect(0, 0, W, H)
        return
      }

      if (nebula) {
        const ny = -((sy * 0.05) % nebula.height)
        ctx.drawImage(nebula, 0, ny)
        ctx.drawImage(nebula, 0, ny + nebula.height)
      }
      const span = H * 2
      for (const s of stars) {
        const y = (((s.y - sy * s.z * 0.15) % span) + span) % span
        if (y > H) continue
        ctx.fillStyle = `rgba(${s.c},${s.a * s.z})`
        const size = s.z * 1.4
        ctx.fillRect(s.x, y, size, size)
      }
    }

    // Coalesce bursts of scroll events into at most one draw per frame.
    let raf = 0
    const schedule = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        draw()
      })
    }
    const onResize = () => {
      build()
      draw()
    }

    build()
    draw()
    window.addEventListener('resize', onResize)
    if (!light && !reduced) window.addEventListener('scroll', schedule, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', schedule)
    }
  }, [light])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 0 }}
    />
  )
}
