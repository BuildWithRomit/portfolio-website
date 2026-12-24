import Section from '@/components/Section'
import { services } from '@/data/portfolio'

export default function Services() {
  return (
    <Section
      id="services"
      title="How I can help."
      intro="From first prototype to production. I take ownership end to end, so you get one engineer for the whole system."
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,270px),1fr))', gap: 14 }}>
        {services.map((s) => (
          <div key={s.title} className="panel lift flex flex-col" style={{ gap: 14, padding: 28 }}>
            <span className="tile" style={{ width: 42, height: 42, fontSize: 14 }} aria-hidden="true">{s.icon}</span>
            <div style={{ fontWeight: 700, fontSize: 20 }}>{s.title}</div>
            <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--mute)', margin: 0, textWrap: 'pretty' }}>
              {s.description}
            </p>
            <div className="flex flex-wrap" style={{ gap: 6, marginTop: 'auto', paddingTop: 6 }}>
              {s.tags.map((t) => <span key={t} className="pill">{t}</span>)}
            </div>
          </div>
        ))}
      </div>
    </Section>
  )
}
