import Section from '@/components/Section'
import { stack } from '@/data/portfolio'

export default function TechArsenal() {
  return (
    <Section id="stack" title="The stack.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 14 }}>
        {stack.map((group, i) => (
          <div key={group.title} className="panel lift" style={{ padding: 24 }}>
            <div
              className="mono flex justify-between"
              style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.18em', color: 'var(--mute)' }}
            >
              <span>{group.title}</span>
              <span style={{ color: 'var(--acc)' }}>{String(i + 1).padStart(2, '0')}</span>
            </div>
            <div className="flex flex-wrap" style={{ gap: 8, marginTop: 18 }}>
              {group.items.map((item) => (
                <span key={item} className="pill pill-lg">{item}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}
