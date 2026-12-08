import { useEffect, useState } from 'react'
import { Reveal } from '@/components/Section'
import { education } from '@/data/portfolio'
import { stageLabel } from '@/lib/sections'

const CGPA = 9.5
const MAX = 10
// Circumference of the r=44 ring in the 100×100 viewBox.
const RING = 276.5

export default function Education() {
  const [p, setP] = useState(0)

  // Sweep the ring in once, matching the stats strip's easing.
  useEffect(() => {
    const start = performance.now()
    let raf = 0
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 1800)
      setP(1 - Math.pow(1 - k, 3))
      if (k < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <section id="education" className="shell">
      <Reveal>
        <div className="stage">{stageLabel('education')}</div>

        <div
          className="panel"
          style={{ marginTop: 28, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', overflow: 'hidden' }}
        >
          <div style={{ padding: 36 }}>
            <div className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--mute)', letterSpacing: '0.12em' }}>
              {education.period.toUpperCase()}
            </div>
            <div className="display" style={{ fontSize: 28, marginTop: 12 }}>{education.degree}</div>
            <div style={{ fontSize: 17, color: 'var(--acc)', marginTop: 8 }}>{education.university}</div>
            <div style={{ fontSize: 15, color: 'var(--mute)', marginTop: 6 }}>{education.specialization}</div>
          </div>

          <div
            className="flex items-center flex-wrap"
            style={{ padding: 36, borderLeft: '1px solid var(--line)', gap: 28 }}
          >
            <div style={{ position: 'relative', width: 132, height: 132, flex: 'none' }}>
              <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%', transform: 'rotate(-90deg)' }} aria-hidden="true">
                <circle cx="50" cy="50" r="44" fill="none" stroke="var(--line)" strokeWidth="4" />
                <circle
                  cx="50" cy="50" r="44" fill="none" stroke="var(--acc)" strokeWidth="4" strokeLinecap="round"
                  strokeDasharray={RING}
                  strokeDashoffset={RING * (1 - (CGPA / MAX) * p)}
                />
              </svg>
              <div className="display" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 30 }}>
                {(CGPA * p).toFixed(1)}
              </div>
            </div>
            <div>
              <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.2em', color: 'var(--mute)' }}>CGPA</div>
              <div style={{ fontSize: 16, color: 'var(--mute)', marginTop: 6 }}>out of {MAX}</div>
            </div>
          </div>
        </div>

        <div
          style={{ marginTop: 14, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,260px),1fr))', gap: 14 }}
        >
          {education.achievements.map((a) => (
            <div key={a.text} className="panel lift flex items-start" style={{ padding: 20, gap: 14 }}>
              <span style={{ fontSize: 20, flex: 'none', lineHeight: 1.2 }} aria-hidden="true">{a.icon}</span>
              <span style={{ fontSize: 15, lineHeight: 1.55, color: 'var(--mute)', textWrap: 'pretty' }}>{a.text}</span>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  )
}
