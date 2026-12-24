import { GithubIcon, LinkedinIcon } from '@/components/icons'
import { socials, contactEmail, resumeUrl, location, experiences } from '@/data/portfolio'
import { scrollToId } from '@/lib/sections'
import portrait from '@/assets/portfolioDp.jpeg'

function SocialGlyph({ icon }: { icon: string }) {
  if (icon === 'github') return <GithubIcon size={18} />
  if (icon === 'linkedin') return <LinkedinIcon size={18} />
  return <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>&lt;/&gt;</span>
}

/**
 * Two columns on wide screens: the pitch on the left, the landscape portrait on
 * the right. Below 960px they stack, text first, photo full width beneath it.
 * The layout lives in `.hero-grid` / `.hero-photo` in index.css.
 */
export default function Hero() {
  const current = experiences.find((e) => e.current)
  // "Leap91 Technologies Pvt. Ltd." → "Leap91 Technologies" for the caption.
  const company = current?.company.replace(/\s+Pvt\.?\s*Ltd\.?$/i, '')
  const city = location.label.split(',')[0]

  return (
    <section id="top" className="hero-grid">
      <div className="hero-copy">
        <div
          className="mono inline-flex items-center"
          style={{
            gap: 10, padding: '7px 14px', border: '1px solid var(--line)', borderRadius: 999,
            fontSize: 12, fontWeight: 500, color: 'var(--mute)', background: 'var(--glass)',
          }}
        >
          <span className="live-dot"><span /><span /></span>
          Available for work · {city}, India
        </div>

        <h1 className="display" style={{ fontSize: 'clamp(44px,6.4vw,80px)', margin: '26px 0 0' }}>
          Romit Pal<span style={{ color: 'var(--acc)' }}>.</span>
        </h1>

        <p style={{ fontSize: 'clamp(20px,2.2vw,26px)', fontWeight: 600, lineHeight: 1.3, margin: '16px 0 0', maxWidth: 560, textWrap: 'balance' }}>
          Software engineer building{' '}
          <span style={{ color: 'var(--acc)' }}>real‑time voice AI</span> and LLM systems.
        </p>

        <p style={{ fontSize: 17, lineHeight: 1.7, color: 'var(--mute)', margin: '18px 0 0', maxWidth: 540, textWrap: 'pretty' }}>
          I design and ship production backends and voice pipelines — sub‑500ms conversational
          latency, RAG-powered assistants, and two voice AI apps live on Google Play.
        </p>

        <div className="flex flex-wrap items-center" style={{ gap: 10, marginTop: 34 }}>
          <button onClick={() => scrollToId('projects')} className="btn-primary">View my work →</button>
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Résumé ↗</a>
        </div>

        <div className="flex flex-wrap items-center" style={{ gap: 8, marginTop: 22 }}>
          {socials.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" title={s.label} aria-label={s.label} className="icon-btn">
              <SocialGlyph icon={s.icon} />
            </a>
          ))}
          <a href={`mailto:${contactEmail}`} title="Email" aria-label="Email" className="icon-btn">
            <span className="mono" style={{ fontSize: 15, fontWeight: 700 }}>@</span>
          </a>
        </div>
      </div>

      <figure className="hero-photo">
        <img
          src={portrait}
          alt="Romit Pal at work on a laptop"
          width={1600}
          height={900}
          fetchPriority="high"
          decoding="async"
        />
        {current && (
          <figcaption className="hero-caption">
            <span className="mono" style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.16em', color: 'var(--mute)', textTransform: 'uppercase' }}>
              Currently
            </span>
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
              SDE · {company}
            </span>
          </figcaption>
        )}
      </figure>
    </section>
  )
}
