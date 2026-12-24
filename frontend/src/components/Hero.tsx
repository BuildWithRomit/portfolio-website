import { GithubIcon, LinkedinIcon } from '@/components/icons'
import StatsStrip from '@/components/StatsStrip'
import { socials, contactEmail, resumeUrl, experiences } from '@/data/portfolio'
import { scrollToId } from '@/lib/sections'
import avif1280 from '@/assets/portrait/portrait-1280.avif'
import avif800 from '@/assets/portrait/portrait-800.avif'
import webp1280 from '@/assets/portrait/portrait-1280.webp'
import webp800 from '@/assets/portrait/portrait-800.webp'
import jpg1280 from '@/assets/portrait/portrait-1280.jpg'

/** The rendered photo is at most ~600px wide on desktop and full width on phones. */
const SIZES = '(max-width: 960px) 100vw, 600px'

function SocialGlyph({ icon }: { icon: string }) {
  if (icon === 'github') return <GithubIcon size={18} />
  if (icon === 'linkedin') return <LinkedinIcon size={18} />
  return <span className="mono" style={{ fontSize: 12, fontWeight: 700 }} aria-hidden="true">&lt;/&gt;</span>
}

/**
 * Desktop: pitch on the left, landscape portrait on the right, stats across
 * the full width beneath. On narrow screens the stats move up between the
 * copy and the photo. All layout lives in the `.hero*` rules in index.css.
 */
export default function Hero() {
  const current = experiences.find((e) => e.current)

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero-copy">
        <div
          className="mono inline-flex items-center"
          style={{
            gap: 10, padding: '7px 14px', border: '1px solid var(--line)', borderRadius: 999,
            fontSize: 12, fontWeight: 500, color: 'var(--mute)', background: 'var(--glass)',
          }}
        >
          <span className="live-dot" aria-hidden="true"><span /><span /></span>
          Kolkata, India · Open to remote
        </div>

        <h1 id="hero-title" className="display hero-title">
          Romit Pal<span style={{ color: 'var(--acc)' }}>.</span>
        </h1>

        <p className="hero-sub">
          Software engineer who builds and ships products{' '}
          <span style={{ color: 'var(--acc)', whiteSpace: 'nowrap' }}>end to end.</span>
        </p>

        <p className="hero-body">
          I&apos;m the sole developer of two voice AI apps on Google Play with 1,000+ active users.
          I work across backend, AI and mobile, from first idea to production.
        </p>

        <p className="hero-tech">
          <span className="sr-only">Core stack: </span>
          Python, FastAPI, AWS, Docker, LLMs, WebRTC
        </p>

        <div className="hero-actions">
          <button onClick={() => scrollToId('projects')} className="btn-primary">View my work →</button>
          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-outline" aria-label="Résumé (opens in a new tab)">
            Résumé ↗
          </a>
        </div>

        <div className="hero-socials">
          {socials.map((s) => (
            <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" title={s.label} aria-label={`${s.label} (opens in a new tab)`} className="icon-btn">
              <SocialGlyph icon={s.icon} />
            </a>
          ))}
          <a href={`mailto:${contactEmail}`} title="Email" aria-label={`Email ${contactEmail}`} className="icon-btn">
            <span className="mono" style={{ fontSize: 15, fontWeight: 700 }} aria-hidden="true">@</span>
          </a>
        </div>
      </div>

      <StatsStrip className="hero-stats" />

      <figure className="hero-photo">
        <picture>
          <source type="image/avif" srcSet={`${avif800} 800w, ${avif1280} 1280w`} sizes={SIZES} />
          <source type="image/webp" srcSet={`${webp800} 800w, ${webp1280} 1280w`} sizes={SIZES} />
          <img
            src={jpg1280}
            alt="Romit Pal at work on a laptop"
            width={1280}
            height={720}
            fetchPriority="high"
            decoding="async"
          />
        </picture>
        {current && (
          <figcaption className="hero-caption">
            <span className="mono" style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.16em', color: 'var(--mute)', textTransform: 'uppercase' }}>
              Currently
            </span>
            {current.url ? (
              <a
                href={current.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hero-caption-link"
                aria-label={`SDE at ${current.shortCompany} — visit ${current.shortCompany} (opens in a new tab)`}
              >
                SDE · {current.shortCompany} <span aria-hidden="true">↗</span>
              </a>
            ) : (
              <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--ink)' }}>
                SDE · {current.shortCompany}
              </span>
            )}
          </figcaption>
        )}
      </figure>
    </section>
  )
}
