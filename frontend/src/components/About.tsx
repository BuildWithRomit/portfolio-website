import { Reveal } from '@/components/Section'
import Terminal from '@/components/Terminal'
import { stageLabel } from '@/lib/sections'

export default function About() {
  return (
    <section
      id="about"
      className="shell"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,420px),1fr))', gap: 48, alignItems: 'start' }}
    >
      <Reveal>
        <div className="stage">{stageLabel('about')}</div>
        <h2 className="section-title" style={{ fontSize: 'clamp(32px,4.2vw,54px)' }}>
          Software that listens and talks back.
        </h2>
        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--mute)', margin: '24px 0 0', maxWidth: 520, textWrap: 'pretty' }}>
          Software Development Engineer &amp; Full Stack AI Engineer focused on real-time voice AI and
          LLM-powered systems. Currently building the backend and voice pipeline for Crewgle AI at
          Leap91 Technologies — sub-500ms conversational latency, RAG-powered assistants, and a fully
          local speech-to-speech stack for offline enterprise deployments.
        </p>
        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--mute)', margin: '18px 0 0', maxWidth: 520, textWrap: 'pretty' }}>
          Two patents filed, one Springer publication, 9.5 CGPA.
        </p>
        <p className="mono" style={{ fontSize: 13, color: 'var(--mute)', margin: '28px 0 0' }}>
          Mission console → try <span style={{ color: 'var(--acc)' }}>help</span>,{' '}
          <span style={{ color: 'var(--acc)' }}>whoami</span> or{' '}
          <span style={{ color: 'var(--acc)' }}>theme</span>
        </p>
      </Reveal>

      <Reveal delay={0.1}>
        <Terminal />
      </Reveal>
    </section>
  )
}
