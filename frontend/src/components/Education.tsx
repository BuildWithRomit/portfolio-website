import Section from '@/components/Section'
import { education } from '@/data/portfolio'

export default function Education() {
  return (
    <Section id="education" title="Education.">
      <div
        className="panel"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,320px),1fr))', overflow: 'hidden' }}
      >
        <div style={{ padding: 32 }}>
          <div className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--mute)' }}>
            {education.period}
          </div>
          <div style={{ fontWeight: 700, fontSize: 24, marginTop: 10, textWrap: 'balance' }}>{education.degree}</div>
          <div style={{ fontSize: 16, color: 'var(--acc)', marginTop: 6 }}>{education.university}</div>
          <div style={{ fontSize: 15, color: 'var(--mute)', marginTop: 4 }}>{education.specialization}</div>
          <div className="flex items-baseline" style={{ gap: 10, marginTop: 22 }}>
            <span className="display" style={{ fontSize: 34 }}>{education.cgpa.split(' ')[0]}</span>
            <span style={{ fontSize: 14, color: 'var(--mute)' }}>CGPA out of 10</span>
          </div>
        </div>

        <ul
          className="flex flex-col"
          style={{ padding: 32, borderLeft: '1px solid var(--line)', gap: 14, listStyle: 'none', margin: 0 }}
        >
          {education.achievements.map((a) => (
            <li key={a} className="flex" style={{ gap: 12, fontSize: 15, lineHeight: 1.6, color: 'var(--mute)', textWrap: 'pretty' }}>
              <span style={{ color: 'var(--acc)', flex: 'none' }} aria-hidden="true">—</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  )
}
