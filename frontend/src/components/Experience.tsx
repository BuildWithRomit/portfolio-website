import Section from '@/components/Section'
import { experiences } from '@/data/portfolio'

export default function Experience() {
  return (
    <Section id="experience" title="Where I've worked.">
      <div style={{ position: 'relative', paddingLeft: 40 }}>
        <div style={{ position: 'absolute', left: 9, top: 6, bottom: 6, width: 1, background: 'var(--line)' }} />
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

              <div className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--mute)', paddingTop: 4 }}>
                {e.period}
                <div style={{ marginTop: 6, color: 'var(--faint)' }}>{e.location}</div>
                {e.current && (
                  <div className="badge badge-green" style={{ marginTop: 10 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ok)' }} />
                    Current
                  </div>
                )}
              </div>

              <div style={{ gridColumn: 'span 2', minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: 22, textWrap: 'balance' }}>{e.role}</div>
                <div style={{ fontSize: 16, color: 'var(--acc)', marginTop: 4 }}>{e.company}</div>
                <ul className="flex flex-col" style={{ gap: 10, margin: '16px 0 0', listStyle: 'none' }}>
                  {e.bullets.map((b) => (
                    <li key={b} className="flex" style={{ gap: 12, fontSize: 16, lineHeight: 1.65, color: 'var(--mute)', textWrap: 'pretty' }}>
                      <span style={{ color: 'var(--acc)', flex: 'none' }} aria-hidden="true">—</span>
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
