import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@/scene/context'
import { NAV_IDS } from '@/lib/sections'
import { useScrollSpy } from '@/hooks/useScrollSpy'

/**
 * Flight instruments: a scroll rail on the right edge with a rocket that
 * climbs it, and a telemetry readout along the bottom. Hidden on narrow
 * viewports, where there is no room for either.
 *
 * ALT and VEL are scroll progress dressed up as a launch profile — 408 km is
 * the ISS's orbit and 7.66 km/s its speed, so a full read of the page is one
 * trip to orbit.
 */
export default function Hud() {
  const [wide, setWide] = useState(() => window.innerWidth >= 980)
  const [tele, setTele] = useState({ t: '00:00:00', alt: '0', vel: '0.00' })
  const fillRef = useRef<HTMLDivElement>(null)
  const rocketRef = useRef<HTMLDivElement>(null)
  const progRef = useRef(0)
  const active = useScrollSpy(NAV_IDS)

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 980)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  // The rail is written directly to the DOM every frame; the numbers only
  // re-render five times a second, which is as often as they can be read.
  useFrame(({ prog }) => {
    progRef.current = prog
    if (fillRef.current) fillRef.current.style.height = `${prog * 100}%`
    if (rocketRef.current) rocketRef.current.style.bottom = `${prog * 100}%`
  })

  useEffect(() => {
    // Mission clock starts when the HUD mounts.
    const t0 = performance.now()
    const id = setInterval(() => {
      const s = Math.floor((performance.now() - t0) / 1000)
      const pad = (n: number) => String(n).padStart(2, '0')
      setTele({
        t: `${pad(Math.floor(s / 3600))}:${pad(Math.floor(s / 60) % 60)}:${pad(s % 60)}`,
        alt: Math.round(progRef.current * 408).toLocaleString(),
        vel: (progRef.current * 7.66).toFixed(2),
      })
    }, 200)
    return () => clearInterval(id)
  }, [])

  if (!wide) return null

  const stage = active ? active.toUpperCase() : 'PRE-LAUNCH'

  return (
    <>
      <div style={{ position: 'fixed', right: 18, top: 110, bottom: 110, width: 2, zIndex: 15, pointerEvents: 'none' }} aria-hidden="true">
        <div style={{ position: 'absolute', inset: 0, background: 'var(--line)', borderRadius: 2 }} />
        <div ref={fillRef} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 0, background: 'var(--acc)', borderRadius: 2, boxShadow: '0 0 10px var(--acc)' }} />
        <div ref={rocketRef} style={{ position: 'absolute', left: -5, bottom: 0, width: 12, height: 22, transform: 'translateY(50%)' }}>
          <svg viewBox="0 0 12 22" style={{ width: '100%', height: '100%' }}>
            <path d="M6 0 C9 3 9.5 6 9.5 9 L9.5 18 L2.5 18 L2.5 9 C2.5 6 3 3 6 0Z" fill="var(--ink)" />
            <path d="M3.5 18 L8.5 18 L6 22Z" fill="var(--acc)" />
          </svg>
        </div>
      </div>

      <div
        className="mono flex flex-wrap"
        aria-hidden="true"
        style={{
          position: 'fixed', right: 44, bottom: 16, zIndex: 15, gap: 16, padding: '10px 16px',
          border: '1px solid var(--line)', borderRadius: 999, background: 'var(--glass)',
          backdropFilter: 'blur(14px)', WebkitBackdropFilter: 'blur(14px)',
          fontSize: 10, fontWeight: 500, letterSpacing: '0.14em', color: 'var(--mute)',
        }}
      >
        <span>T+ <span style={{ color: 'var(--ink)' }}>{tele.t}</span></span>
        <span>ALT <span style={{ color: 'var(--ink)' }}>{tele.alt} KM</span></span>
        <span>VEL <span style={{ color: 'var(--ink)' }}>{tele.vel} KM/S</span></span>
        <span style={{ color: 'var(--acc)' }}>{stage}</span>
      </div>
    </>
  )
}
