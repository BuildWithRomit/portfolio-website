import { Reveal } from '@/components/Section'
import { stageLabel } from '@/lib/sections'
import { experiences, location, patents } from '@/data/portfolio'

const current = experiences.find((e) => e.current)

/** Label/value pairs for the "at a glance" card — derived from the data where possible so it can't drift. */
const FACTS: { label: string; value: string }[] = [
  { label: 'Role', value: current ? current.role.split(' — ')[0] : 'Software Engineer' },
  { label: 'Company', value: current?.company ?? '—' },
  { label: 'Focus', value: 'Backend · AI · Mobile' },
  { label: 'Research', value: `${patents.length} patent applications · Springer publication` },
  { label: 'Location', value: location.label },
]

export default function About() {
  return (
    <section
      id="about"
      className="shell"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: 56, alignItems: 'start' }}
    >
      <Reveal>
        <div className="stage">{stageLabel('about')}</div>
        <h2 className="section-title">I take products from idea to production.</h2>
        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--body)', margin: '24px 0 0', maxWidth: 560, textWrap: 'pretty' }}>
          I&apos;m a software engineer at Leap91, working across backend, AI and mobile. I&apos;m the sole
          developer of two live voice AI apps, and I build the backend and voice pipeline for Crewgle AI,
          an AI recruitment platform. I own the work end to end: API design, data modelling, deployment
          and fixing what breaks in production.
        </p>
      </Reveal>

      <Reveal delay={0.08}>
        <dl className="panel" style={{ padding: '8px 28px', margin: 0 }}>
          {FACTS.map((f, i) => (
            <div
              key={f.label}
              style={{
                display: 'grid', gridTemplateColumns: '110px minmax(0,1fr)', gap: 16, padding: '16px 0',
                borderTop: i === 0 ? 'none' : '1px solid var(--line)',
              }}
            >
              <dt className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--faint)', paddingTop: 2 }}>{f.label}</dt>
              <dd style={{ fontSize: 15, fontWeight: 500, margin: 0 }}>{f.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  )
}
