import { useEffect, useMemo, useRef } from 'react'
import { useTheme } from '@/context/theme'
import { SceneContext, type FrameInfo, type SceneApi } from '@/scene/context'

/**
 * The full-viewport background canvas and the single animation loop that drives
 * it. Everything visual that is not DOM lives here: nebula clouds, drifting
 * dust, twinkling stars, shooting stars, the planet horizon, the light-mode
 * morning sky, and the particle system (rocket exhaust, pointer vapour, tap
 * bursts).
 *
 * Sections that need per-frame work of their own — the hero's orbiting
 * satellites, the scroll rail, the equaliser — subscribe through `useFrame`
 * rather than starting their own loops, so the page runs on one
 * requestAnimationFrame no matter how many sections are mounted.
 */

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  /** Growth per frame. */
  g: number
  life: number
  max: number
  a: number
  /** Rings are stroked circles (the tap burst); everything else is a soft puff. */
  ring?: boolean
}

function softSprite(rgba: string) {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')
  if (g) {
    const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
    grad.addColorStop(0, `${rgba}1)`)
    grad.addColorStop(0.45, `${rgba}0.5)`)
    grad.addColorStop(1, `${rgba}0)`)
    g.fillStyle = grad
    g.fillRect(0, 0, 64, 64)
  }
  return c
}

export function SceneProvider({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()

  // Mutable scene state. Kept in refs so the loop never restarts and never
  // re-renders React.
  const parts = useRef<Particle[]>([])
  const subs = useRef(new Set<(f: FrameInfo) => void>())
  const lightRef = useRef(theme === 'light')

  // The loop reads the theme from a ref so that toggling it never tears down
  // and rebuilds the starfield.
  useEffect(() => {
    lightRef.current = theme === 'light'
  }, [theme])

  const api = useMemo<SceneApi>(
    () => ({
      burst: (x, y, k = 1) => {
        parts.current.push({ ring: true, x, y, vx: 0, vy: 0, r: 4, g: 3.2, life: 0, max: 40, a: 0.7 })
        for (let i = 0; i < 18 * k; i++) {
          const a = Math.random() * 6.28
          const s = 1 + Math.random() * 3 * k
          parts.current.push({
            x, y,
            vx: Math.cos(a) * s,
            vy: Math.sin(a) * s,
            r: 5, g: 0.5, life: 0,
            max: 70 + Math.random() * 40,
            a: 0.35,
          })
        }
      },
      puff: (p) => {
        parts.current.push({
          x: p.x, y: p.y,
          vx: p.vx ?? 0, vy: p.vy ?? 0,
          r: p.r ?? 3, g: p.g ?? 0.22,
          life: 0, max: p.max ?? 55, a: p.a ?? 0.3,
        })
      },
      subscribe: (cb) => {
        subs.current.add(cb)
        return () => subs.current.delete(cb)
      },
    }),
    [],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    type Star = { x: number; y: number; z: number; tw: number; c: string; big: boolean }
    type Cloud = { x: number; y: number; s: number; v: number; z: number; puffs: { dx: number; dy: number; r: number }[] }
    type Shoot = { x: number; y: number; vx: number; vy: number; life: number; max: number }

    let W = 0
    let H = 0
    let stars: Star[] = []
    let clouds: Cloud[] = []
    let shoots: Shoot[] = []
    let nebula: HTMLCanvasElement | null = null
    let dust: HTMLCanvasElement | null = null

    let mx = 0
    let my = 0
    let ssy: number | null = null
    let lastSy = 0

    const spriteDark = softSprite('rgba(225,229,238,')
    const spriteLight = softSprite('rgba(255,255,255,')

    const build = () => {
      const dpr = Math.min(window.innerWidth < 820 ? 1.5 : 2, window.devicePixelRatio || 1)
      W = window.innerWidth
      H = window.innerHeight
      canvas.width = W * dpr
      canvas.height = H * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      // Stars are laid out over three viewport heights and wrapped, so they
      // keep scrolling past forever without allocating per-scroll.
      const n = Math.round((W * H) / 6500)
      const tints = ['236,238,243', '236,238,243', '236,238,243', '190,210,255', '255,220,190', '210,190,255']
      stars = Array.from({ length: Math.round(n * 1.6) }, () => ({
        x: Math.random() * W,
        y: Math.random() * H * 3,
        z: 0.2 + Math.random() * 0.8,
        tw: Math.random() * 6.28,
        c: tints[Math.floor(Math.random() * tints.length)],
        big: Math.random() < 0.025,
      }))

      // Nebula and dust are pre-rendered once to offscreen canvases and then
      // tiled vertically — far cheaper than painting gradients every frame.
      const nb = document.createElement('canvas')
      nb.width = W
      nb.height = H * 2
      const ng = nb.getContext('2d')
      if (ng) {
        const blobs: [number, number, string, number][] = [
          [0.18, 0.2, '120,80,220', 0.55],
          [0.82, 0.35, '40,120,230', 0.5],
          [0.6, 0.8, '230,90,120', 0.35],
          [0.25, 0.7, '40,170,200', 0.3],
          [0.75, 1.4, '150,90,230', 0.45],
          [0.2, 1.6, '230,110,60', 0.25],
        ]
        for (const [x, y, c, a] of blobs) {
          const r = Math.max(W, H) * (0.35 + Math.random() * 0.2)
          const gr = ng.createRadialGradient(x * W, y * H, 0, x * W, y * H, r)
          gr.addColorStop(0, `rgba(${c},${a * 0.35})`)
          gr.addColorStop(0.5, `rgba(${c},${a * 0.1})`)
          gr.addColorStop(1, `rgba(${c},0)`)
          ng.fillStyle = gr
          ng.fillRect(0, 0, nb.width, nb.height)
        }
      }
      nebula = nb

      const ds = document.createElement('canvas')
      ds.width = W
      ds.height = H * 3
      const dg = ds.getContext('2d')
      if (dg) {
        const count = (2200 * (W * H)) / 1.4e6
        for (let i = 0; i < count; i++) {
          dg.fillStyle = `rgba(220,228,255,${Math.random() * 0.35})`
          dg.fillRect(Math.random() * ds.width, Math.random() * ds.height, 0.8, 0.8)
        }
      }
      dust = ds

      clouds = Array.from({ length: 16 }, (_, i) => ({
        x: Math.random() * W * 1.4 - W * 0.2,
        y: H * (0.35 + i * 0.2) + Math.random() * 80,
        s: 0.6 + Math.random() * 0.9,
        v: 0.05 + Math.random() * 0.12,
        z: 0.3 + Math.random() * 0.7,
        puffs: Array.from({ length: 7 }, () => ({
          dx: (Math.random() - 0.5) * 260,
          dy: (Math.random() - 0.5) * 34,
          r: 50 + Math.random() * 70,
        })),
      }))
      shoots = []
    }

    build()
    const onResize = () => build()
    window.addEventListener('resize', onResize)

    const onPointerMove = (e: PointerEvent) => {
      const dx = e.clientX - mx
      const dy = e.clientY - my
      mx = e.clientX
      my = e.clientY
      // A faint vapour trail behind a quickly-moving cursor.
      if (!reduced && Math.hypot(dx, dy) > 8 && Math.random() < 0.25) {
        parts.current.push({
          x: e.clientX, y: e.clientY,
          vx: -dx * 0.01, vy: -dy * 0.01 - 0.1,
          r: 3, g: 0.25, life: 0, max: 50, a: 0.12,
        })
      }
    }
    const onPointerDown = (e: PointerEvent) => {
      const el = e.target as HTMLElement | null
      // Don't fire a burst when the tap was meant for a control.
      if (el?.closest?.('input,button,a,textarea,label,select')) return
      api.burst(e.clientX, e.clientY, 1)
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerdown', onPointerDown, { passive: true })

    let raf = 0
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop)
      if (document.hidden) return

      const light = lightRef.current
      const rsy = window.scrollY
      const dv = rsy - lastSy
      lastSy = rsy
      // Ease the scroll position so the parallax layers glide instead of
      // snapping on fast wheel scrolls.
      ssy = ssy == null || reduced ? rsy : ssy + (rsy - ssy) * 0.075
      const sy = ssy

      ctx.clearRect(0, 0, W, H)
      const ox = (mx - W / 2) * -0.02
      const oy = (my - H / 2) * -0.02

      if (!light) {
        if (nebula) {
          const ny = -((sy * 0.08) % H) + oy * 0.3
          ctx.drawImage(nebula, ox * 0.3, ny)
          ctx.drawImage(nebula, ox * 0.3, ny + nebula.height)
        }
        if (dust) {
          const dy = -((sy * 0.15) % (H * 2))
          ctx.drawImage(dust, ox * 0.15, dy)
          ctx.drawImage(dust, ox * 0.15, dy + dust.height)
        }
        if (!reduced && Math.random() < 0.006 && shoots.length < 2) {
          const a = 0.5 + Math.random() * 0.5
          shoots.push({ x: Math.random() * W, y: Math.random() * H * 0.5, vx: -Math.cos(a) * 14, vy: Math.sin(a) * 9, life: 0, max: 45 })
        }
        shoots = shoots.filter((s) => {
          s.life++
          s.x += s.vx
          s.y += s.vy
          const k = Math.sin((Math.PI * s.life) / s.max)
          const gr = ctx.createLinearGradient(s.x, s.y, s.x - s.vx * 8, s.y - s.vy * 8)
          gr.addColorStop(0, `rgba(255,255,255,${0.9 * k})`)
          gr.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.strokeStyle = gr
          ctx.lineWidth = 1.4
          ctx.beginPath()
          ctx.moveTo(s.x, s.y)
          ctx.lineTo(s.x - s.vx * 8, s.y - s.vy * 8)
          ctx.stroke()
          return s.life < s.max
        })
      }

      const docMax = Math.max(1, document.documentElement.scrollHeight - H)
      const prog = Math.min(1, sy / docMax)

      if (light) {
        // Morning sky: the gradient cools and deepens as the page climbs, the
        // sun sinks below the fold, and stars fade in near the top of the climb.
        const mix = (a: number[], b: number[], k: number) => a.map((v, i) => Math.round(v + (b[i] - v) * k))
        const top = mix([176, 206, 236], [122, 148, 206], prog)
        const mid = mix([226, 236, 246], [184, 198, 232], prog)
        const bot = mix([252, 226, 206], [222, 206, 236], prog)
        const sg = ctx.createLinearGradient(0, 0, 0, H)
        sg.addColorStop(0, `rgb(${top})`)
        sg.addColorStop(0.55, `rgb(${mid})`)
        sg.addColorStop(1, `rgb(${bot})`)
        ctx.fillStyle = sg
        ctx.fillRect(0, 0, W, H)

        const sunY = H * 0.92 + sy * 0.35
        const sunX = W * 0.78 + ox * 0.5
        if (sunY < H + 400) {
          const su = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, Math.max(W, H) * 0.55)
          su.addColorStop(0, 'rgba(255,246,228,0.95)')
          su.addColorStop(0.06, 'rgba(255,220,180,0.7)')
          su.addColorStop(0.3, 'rgba(255,190,150,0.25)')
          su.addColorStop(1, 'rgba(255,190,150,0)')
          ctx.fillStyle = su
          ctx.fillRect(0, 0, W, H)
        }
        if (prog > 0.02) {
          for (const s of stars) {
            const y = (((s.y - sy * s.z * 0.35 + oy * s.z) % (H * 3)) + H * 3) % (H * 3)
            if (y > H * 0.7) continue
            const a = Math.min(0.85, prog * 1.6) * s.z * (1 - y / (H * 0.7)) * (0.6 + 0.4 * Math.sin(t / 700 + s.tw))
            ctx.fillStyle = `rgba(255,255,255,${a})`
            ctx.fillRect(s.x + ox * s.z, y, s.z * 1.6, s.z * 1.6)
          }
        }
        for (const c of clouds) {
          c.x += c.v
          if (c.x > W + 300) c.x = -300
          const cy = c.y - sy * (0.4 + c.z * 0.5) + oy * c.z
          if (cy < -200 || cy > H + 200) continue
          ctx.globalAlpha = 0.5 * c.z
          for (const p of c.puffs) {
            const r = p.r * c.s
            ctx.drawImage(spriteLight, c.x + p.dx * c.s + ox * c.z - r, cy + p.dy * c.s - r, r * 2, r * 2)
          }
          ctx.globalAlpha = 1
        }
      } else {
        // The curve of a planet rising from below as you scroll back to the top.
        const R = Math.max(W, H) * 2.2
        const horizon = H * 1.02 - sy * 0.55
        const cy = horizon + R
        if (horizon < H + 80 && horizon > -R * 0.05) {
          const g2 = ctx.createRadialGradient(W / 2, cy, R * 0.985, W / 2, cy, R * 1.04)
          g2.addColorStop(0, 'rgba(10,20,48,1)')
          g2.addColorStop(0.3, 'rgba(90,150,255,0.35)')
          g2.addColorStop(1, 'rgba(90,150,255,0)')
          ctx.fillStyle = g2
          ctx.beginPath()
          ctx.arc(W / 2, cy, R * 1.04, 0, 6.283)
          ctx.fill()
          ctx.fillStyle = 'rgba(8,16,40,1)'
          ctx.beginPath()
          ctx.arc(W / 2, cy, R * 0.985, 0, 6.283)
          ctx.fill()
        }

        for (const s of stars) {
          const y = (((s.y - sy * s.z * 0.35 + oy * s.z) % (H * 3)) + H * 3) % (H * 3)
          if (y > H) continue
          const x = s.x + ox * s.z
          const a = (0.35 + 0.55 * (0.5 + 0.5 * Math.sin(t / 700 + s.tw))) * s.z
          if (s.big) {
            // A handful of stars get a glow and diffraction spikes.
            const r = 2 + 2 * s.z
            const gl = ctx.createRadialGradient(x, y, 0, x, y, r * 4)
            gl.addColorStop(0, `rgba(${s.c},${a})`)
            gl.addColorStop(1, `rgba(${s.c},0)`)
            ctx.fillStyle = gl
            ctx.fillRect(x - r * 4, y - r * 4, r * 8, r * 8)
            ctx.fillStyle = `rgba(${s.c},${a * 0.5})`
            ctx.fillRect(x - r * 3, y - 0.4, r * 6, 0.8)
            ctx.fillRect(x - 0.4, y - r * 3, 0.8, r * 6)
            continue
          }
          ctx.fillStyle = `rgba(${s.c},${a})`
          ctx.fillRect(x, y, s.z * 1.5, s.z * 1.5)
        }
      }

      // Particles are positioned in viewport space, so counter the page scroll
      // to keep them pinned to the content that emitted them.
      for (const p of parts.current) p.y -= dv

      const info: FrameInfo = { t, sy, prog, light, W, H }
      for (const cb of subs.current) cb(info)

      const cap = reduced ? 0 : W < 820 ? 260 : 600
      if (parts.current.length > cap) parts.current.splice(0, parts.current.length - cap)

      const spr = light ? spriteLight : spriteDark
      const acc = light ? '201,83,30' : '224,112,63'
      parts.current = parts.current.filter((p) => {
        p.life++
        if (p.life > p.max) return false
        const k = 1 - p.life / p.max
        p.r += p.g
        if (p.ring) {
          ctx.strokeStyle = `rgba(${acc},${p.a * k})`
          ctx.lineWidth = 1.5
          ctx.beginPath()
          ctx.arc(p.x, p.y, p.r, 0, 6.283)
          ctx.stroke()
          return true
        }
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.975
        p.vy *= 0.975
        ctx.globalAlpha = p.a * k
        ctx.drawImage(spr, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2)
        ctx.globalAlpha = 1
        return true
      })
    }
    raf = requestAnimationFrame(loop)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerdown', onPointerDown)
    }
  }, [api])

  return (
    <SceneContext.Provider value={api}>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', pointerEvents: 'none', zIndex: 0 }}
      />
      {children}
    </SceneContext.Provider>
  )
}
