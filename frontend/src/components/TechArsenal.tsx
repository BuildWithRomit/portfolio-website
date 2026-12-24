import Section from '@/components/Section'
import { stack } from '@/data/portfolio'

export default function TechArsenal() {
  return (
    <Section id="stack" title="Tools I ship with.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 14 }}>
        {stack.map((group) => (
          <div key={group.title} className="panel" style={{ padding: 24 }}>
            <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.16em', color: 'var(--mute)' }}>
              {group.title}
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
