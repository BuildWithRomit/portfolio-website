import { useRef } from 'react'
import Section from '@/components/Section'
import { experiences } from '@/data/portfolio'
import { useFrame } from '@/scene/context'

export default function Experience() {
  const trackRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)

  // The accent line fills downwards as the timeline passes the middle of the
  // viewport, so progress through the section is also progress through a career.
  useFrame(({ H }) => {
    const track = trackRef.current
    const fill = fillRef.current
    if (!track || !fill) return
    const r = track.getBoundingClientRect()
    const k = Math.max(0, Math.min(1, (H * 0.6 - r.top) / r.height))
    fill.style.height = `${k * Math.max(0, r.height - 12)}px`
  })

  return (
    <Section id="experience" title="Experience.">
      <div ref={trackRef} style={{ position: 'relative', paddingLeft: 40 }}>
        <div style={{ position: 'absolute', left: 9, top: 6, bottom: 6, width: 1, background: 'var(--line)' }} />
        <div
          ref={fillRef}
          style={{
            position: 'absolute', left: 8, top: 6, width: 3, height: 0, borderRadius: 3,
            background: 'var(--acc)', boxShadow: '0 0 12px var(--acc)',
          }}
        />
        <div className="flex flex-col" style={{ gap: 48 }}>
          {experiences.map((e) => (
            <div
              key={e.company}
              style={{ position: 'relative', display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,220px),1fr))', gap: '10px 40px' }}
            >
              <span
                style={{
                  position: 'absolute', left: -40, top: 2, width: 19, height: 19, borderRadius: '50%',
                  background: 'var(--bg)', border: '1px solid var(--acc)', display: 'grid', placeItems: 'center',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--acc)' }} />
              </span>

              <div className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--mute)', letterSpacing: '0.12em', paddingTop: 4 }}>
                {e.period.toUpperCase()}
                <div style={{ marginTop: 8, color: 'var(--faint)', letterSpacing: '0.08em' }}>{e.location}</div>
                {e.current && (
                  <div className="badge badge-green" style={{ marginTop: 10 }}>
                    <span className="live-dot"><span /><span /></span>
                    Current
                  </div>
                )}
              </div>

              <div style={{ gridColumn: 'span 2', minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 24, textWrap: 'balance' }}>{e.role}</div>
                <div style={{ fontSize: 16, color: 'var(--acc)', marginTop: 4 }}>{e.company}</div>
                <ul className="flex flex-col" style={{ gap: 10, margin: '16px 0 0', listStyle: 'none' }}>
                  {e.bullets.map((b) => (
                    <li key={b} className="flex" style={{ gap: 12, fontSize: 16, lineHeight: 1.65, color: 'var(--mute)', textWrap: 'pretty' }}>
                      <span style={{ color: 'var(--acc)', flex: 'none' }}>▸</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Section>
  )
}
