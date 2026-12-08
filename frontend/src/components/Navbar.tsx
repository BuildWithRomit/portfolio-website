import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/context/theme'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { useFrame, useScene } from '@/scene/context'
import { NAV_IDS, NAV_SECTIONS, scrollToId } from '@/lib/sections'

export default function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme, toggle } = useTheme()
  const { puff } = useScene()
  const active = useScrollSpy(NAV_IDS)
  const [wide, setWide] = useState(() => window.innerWidth >= 980)

  const brandRef = useRef<HTMLButtonElement>(null)
  const rocketRef = useRef<HTMLSpanElement>(null)
  const flameRef = useRef<HTMLSpanElement>(null)
  // Timestamp at which the logo rocket should start its loop; null when idle.
  const launchAt = useRef<number | null>(null)
  const trail = useRef<{ x: number; y: number }[]>([])

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 980)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // Fly the little rocket once, shortly after load, so the motion is noticed.
  useEffect(() => {
    const id = setTimeout(() => { launchAt.current = performance.now() }, 900)
    return () => clearTimeout(id)
  }, [])

  // The logo rocket: bobs at rest, and on hover or click flies a full ellipse
  // around the wordmark, trailing exhaust.
  useFrame(({ t }) => {
    const rocket = rocketRef.current
    const brand = brandRef.current
    if (!rocket || !brand) return

    const bw = brand.clientWidth
    const bh = brand.clientHeight
    const cx = (bw - 44) / 2
    const cy = bh / 2
    const rx = cx + 26
    const ry = bh / 2 + 6

    let x = cx + rx
    let y = cy + Math.sin(t / 420) * 1.5
    let rot = Math.sin(t / 900) * 3
    let flame = 0.5 + Math.random() * 0.3
    let flying = false

    const start = launchAt.current
    if (start != null && t >= start) {
      const e = (t - start) / 1000
      const dur = 1.9
      if (e < 0.25) {
        // Pre-launch shudder.
        x += (Math.random() - 0.5) * 1.4
        flame = 0.9 + Math.random() * 0.5
      } else if (e < 0.25 + dur) {
        const k = (e - 0.25) / dur
        const ease = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
        const ang = -ease * Math.PI * 2
        x = cx + rx * Math.cos(ang)
        y = cy + ry * Math.sin(ang) - Math.sin(ease * Math.PI) * 10
        rot = (Math.atan2(-ry * Math.cos(ang), rx * Math.sin(ang)) * 180) / Math.PI + 90
        flame = 1.3 + Math.random() * 0.5
        flying = true
      } else if (e < 0.25 + dur + 0.5) {
        rot *= (e - 0.25 - dur) / 0.5
        flame = 1 - ((e - 0.25 - dur) / 0.5) * 0.5
      } else {
        launchAt.current = null
      }
    }

    rocket.style.transform = `translate(${x - 8}px,${y - 15}px) rotate(${rot}deg)`
    if (flameRef.current) flameRef.current.style.transform = `scaleY(${flame})`

    if (flying) {
      const box = brand.getBoundingClientRect()
      trail.current.push({ x: box.left + x, y: box.top + y })
      if (trail.current.length > 26) trail.current.shift()
      const r = rocket.getBoundingClientRect()
      if (Math.random() < 0.5) {
        puff({
          x: r.left + r.width / 2 + (Math.random() - 0.5) * 4,
          y: r.top + r.height / 2 + (Math.random() - 0.5) * 4,
          vx: (Math.random() - 0.5) * 0.5,
          vy: (Math.random() - 0.5) * 0.5,
          r: 2.5, g: 0.22, max: 50, a: 0.4,
        })
      }
    } else if (trail.current.length) {
      trail.current.length = 0
    }
  })

  const fly = () => { if (launchAt.current == null) launchAt.current = performance.now() }

  return (
    <header
      className="flex items-center justify-between gap-4 flex-wrap"
      style={{ position: 'sticky', top: 0, zIndex: 20, padding: '16px 24px 0' }}
    >
      <button
        ref={brandRef}
        onClick={() => { fly(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
        onMouseEnter={fly}
        aria-label="RomitX — back to top"
        style={{
          position: 'relative', display: 'flex', alignItems: 'center', height: 52,
          padding: '0 44px 0 0', background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--ink)',
        }}
      >
        <span className="display" style={{ fontSize: 24, fontWeight: 900, letterSpacing: '0.02em', lineHeight: 1 }}>ROMIT</span>
        <span className="display" style={{ fontSize: 24, fontWeight: 900, lineHeight: 1, color: 'var(--acc)' }}>X</span>
        <span
          ref={rocketRef}
          aria-hidden="true"
          style={{ position: 'absolute', left: 0, top: 0, width: 16, height: 30, display: 'block', willChange: 'transform', pointerEvents: 'none' }}
        >
          <svg viewBox="0 0 16 30" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
            <path d="M8 0 C12 3.5 12.5 8 12.5 12 L12.5 22 L3.5 22 L3.5 12 C3.5 8 4 3.5 8 0Z" fill="var(--ink)" />
            <rect x="3.5" y="9" width="9" height="2.2" fill="var(--acc)" />
            <circle cx="8" cy="14.5" r="1.6" fill="var(--acc)" />
            <path d="M3.5 16 L0 24 L3.5 22Z M12.5 16 L16 24 L12.5 22Z" fill="var(--ink)" />
            <path d="M5 22 L11 22 L10 24.5 L6 24.5Z" fill="var(--ink)" />
          </svg>
          <span
            ref={flameRef}
            style={{
              position: 'absolute', left: 5, top: 24, width: 6, height: 14,
              transformOrigin: '50% 0',
              borderRadius: '50% 50% 50% 50% / 20% 20% 80% 80%',
              background: 'linear-gradient(#FFF,#FFC98A 30%,#FF7A3A 60%,rgba(255,106,43,0))',
              filter: 'blur(0.4px)',
            }}
          />
        </span>
      </button>

      <nav
        className="flex items-center flex-wrap justify-center"
        style={{
          gap: 2, padding: 6, border: '1px solid var(--line)', borderRadius: 999,
          background: 'var(--glass)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', maxWidth: '100%',
        }}
      >
        {wide &&
          NAV_SECTIONS.map((s) => {
            const on = active === s.id
            return (
              <button
                key={s.id}
                onClick={() => scrollToId(s.id)}
                style={{
                  font: "500 13px 'Archivo',sans-serif",
                  color: on ? 'var(--ink)' : 'var(--mute)',
                  background: on ? 'var(--bg3)' : 'transparent',
                  border: 0, padding: '8px 10px', borderRadius: 999, cursor: 'pointer', transition: 'all .25s',
                }}
              >
                {s.label}
              </button>
            )
          })}

        <button
          onClick={onOpenPalette}
          className="mono flex items-center"
          aria-label="Open command palette"
          style={{
            gap: 8, marginLeft: 6, fontSize: 12, fontWeight: 500, color: 'var(--mute)',
            background: 'transparent', border: '1px solid var(--line)', borderRadius: 999,
            padding: wide ? '4px' : '4px 4px 4px 12px', cursor: 'pointer',
          }}
        >
          {!wide && 'Menu'}
          <span style={{ padding: '2px 6px', borderRadius: 5, background: 'var(--bg3)', color: 'var(--ink)' }}>⌘K</span>
        </button>

        <button
          onClick={(e) => toggle(e.clientX, e.clientY)}
          title="Toggle theme"
          aria-label="Toggle theme"
          style={{
            width: 34, height: 34, marginLeft: 4, borderRadius: '50%', border: '1px solid var(--line)',
            background: 'transparent', color: 'var(--ink)', cursor: 'pointer', fontSize: 14,
          }}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        <button
          onClick={() => scrollToId('contact')}
          style={{
            marginLeft: 4, font: "600 13px 'Archivo',sans-serif", color: 'var(--acc-ink)',
            background: 'var(--acc)', border: 0, padding: '10px 18px', borderRadius: 999, cursor: 'pointer',
          }}
        >
          Contact
        </button>
      </nav>
    </header>
  )
}
