import { Reveal } from '@/components/Section'
import { stageLabel } from '@/lib/sections'
import { education, experiences, location, patents, projects } from '@/data/portfolio'

const current = experiences.find((e) => e.current)
const shipped = projects.filter((p) => p.live.includes('play.google.com')).length

/** Label/value pairs for the "at a glance" card — derived from the data so it can't drift. */
const FACTS: { label: string; value: string }[] = [
  { label: 'Role', value: current ? current.role.split(' — ')[0] : 'Software Engineer' },
  { label: 'Company', value: current ? current.company.replace(/\s+Pvt\.?\s*Ltd\.?$/i, '') : '—' },
  { label: 'Focus', value: 'Voice AI · LLM systems · Backend' },
  { label: 'Shipped', value: `${shipped} apps live on Google Play` },
  { label: 'Research', value: `${patents.length} patents filed · Springer publication` },
  { label: 'Education', value: `B.Tech CSE (AI & ML) · CGPA ${education.cgpa.split(' ')[0]}` },
  { label: 'Based in', value: location.label },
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
        <h2 className="section-title">Software that listens, reasons and talks back.</h2>
        <p style={{ fontSize: 17, lineHeight: 1.75, color: 'var(--mute)', margin: '24px 0 0', maxWidth: 540, textWrap: 'pretty' }}>
          I&apos;m a Software Development Engineer and Full Stack AI Engineer focused on real-time voice AI
          and LLM-powered systems. At Leap91 Technologies I build the backend and voice pipeline for
          Crewgle AI — sub-500ms conversational latency, RAG-powered assistants, and a fully local
          speech-to-speech stack for offline enterprise deployments.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.75, color: 'var(--mute)', margin: '18px 0 0', maxWidth: 540, textWrap: 'pretty' }}>
          I take ownership end to end, from API design and data modelling to deployment, and I care
          about the details that make AI products feel fast and dependable in production.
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
