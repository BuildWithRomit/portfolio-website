import { useEffect, useState } from 'react'
import { statReadouts } from '@/data/portfolio'

/**
 * The four headline numbers, counting up once on load. One eased progress
 * value drives all of them, so they land together.
 */
export default function StatsStrip() {
  const [p, setP] = useState(0)

  useEffect(() => {
    const start = performance.now()
    const duration = 1800
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / duration)
      setP(1 - Math.pow(1 - k, 3))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section className="shell" style={{ padding: '24px 24px 72px' }}>
      <div
        className="panel"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
          overflow: 'hidden',
          backdropFilter: 'blur(14px)',
          WebkitBackdropFilter: 'blur(14px)',
        }}
      >
        {statReadouts.map((s, i) => (
          <div
            key={s.code}
            className="tint-hover"
            style={{
              padding: 26,
              // No divider after the last cell; the wrap point moves with the
              // grid, so a right border on every cell is the closest we get.
              borderRight: i === statReadouts.length - 1 ? 'none' : '1px solid var(--line)',
            }}
          >
            <div className="mono" style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.2em', color: 'var(--mute)' }}>
              {s.code}
            </div>
            <div className="display" style={{ fontSize: 42, marginTop: 10, lineHeight: 1 }}>
              {(s.value * p).toFixed(s.decimals)}
              <span style={{ color: 'var(--acc)' }}>{s.suffix}</span>
            </div>
            <div style={{ fontSize: 14, color: 'var(--mute)', marginTop: 4 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
