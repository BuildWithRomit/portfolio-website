import Section from '@/components/Section'
import { projects } from '@/data/portfolio'

// The mark's on-dark variant paints the rocket #EDF2FA, which disappears
// against the light-mode plate, so the fallback follows the theme. Both are
// rendered and CSS shows one (.only-dark / .only-light), so the pre-rendered
// HTML is right for either theme before React hydrates.
const MARKS = [
  { src: '/svg/romitx-mark-on-dark.svg', className: 'only-dark' },
  { src: '/svg/romitx-mark-on-light.svg', className: 'only-light' },
]

export default function Projects() {
  return (
    <Section id="projects" title="Selected work.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,460px),1fr))', gap: 20 }}>
        {projects.map((p) => {
          return (
            <div key={p.name} className="panel lift-lg" style={{ overflow: 'hidden' }}>
              {/* No screenshots in the repo yet, so each project gets a plate
                  carrying its app icon. The two shipped apps show their
                  real store icon as a rounded tile — both artworks are opaque
                  and light-backed, so they need the tile rather than sitting
                  bare on the navy. Everything else falls back to the RomitX
                  mark, which is transparent and already on-palette. */}
              <div
                style={{
                  position: 'relative',
                  aspectRatio: '16 / 8',
                  background:
                    'radial-gradient(120% 90% at 20% 10%, var(--acc-dim) 0%, transparent 60%), var(--bg3)',
                  display: 'grid',
                  placeItems: 'center',
                  overflow: 'hidden',
                }}
              >
                {p.icon ? (
                  <img
                    src={p.icon}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    style={{
                      width: 'clamp(76px,16%,104px)',
                      aspectRatio: '1',
                      objectFit: 'cover',
                      borderRadius: '22%',
                      border: '1px solid var(--line)',
                      boxShadow: '0 10px 30px rgb(0 0 0 / 0.35)',
                    }}
                  />
                ) : (
                  MARKS.map((m) => (
                    <img
                      key={m.src}
                      src={m.src}
                      className={m.className}
                      alt=""
                      aria-hidden="true"
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: 'clamp(76px,16%,104px)',
                        aspectRatio: '1',
                        objectFit: 'contain',
                        opacity: 0.4,
                      }}
                    />
                  ))
                )}
                <div
                  className="mono flex justify-end"
                  style={{ position: 'absolute', top: 12, left: 12, right: 12, pointerEvents: 'none', fontSize: 10, fontWeight: 500, letterSpacing: '0.16em' }}
                >
                  {p.live && (
                    <span className="badge" style={{ background: 'var(--glass)', color: 'var(--ok)', backdropFilter: 'blur(8px)' }}>
                      <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--ok)' }} />
                      {p.live.includes('play.google.com') ? 'On Google Play' : 'Live'}
                    </span>
                  )}
                </div>
              </div>

              <div style={{ padding: 24 }}>
                <div style={{ fontWeight: 700, fontSize: 21, textWrap: 'balance' }}>{p.name}</div>
                <p style={{ fontSize: 15, lineHeight: 1.6, color: 'var(--mute)', margin: '10px 0 0', textWrap: 'pretty' }}>
                  {p.description}
                </p>
                <div className="flex flex-wrap" style={{ gap: 6, marginTop: 16 }}>
                  {p.tech.map((t) => <span key={t} className="tech-tag">{t}</span>)}
                </div>
                {(p.live || p.github) && (
                  <div className="flex" style={{ gap: 18, marginTop: 20, font: "600 14px 'Archivo',sans-serif" }}>
                    {p.live && (
                      <a href={p.live} target="_blank" rel="noopener noreferrer">
                        {p.live.includes('play.google.com') ? 'View on Google Play ↗' : 'Visit site ↗'}
                      </a>
                    )}
                    {p.github && (
                      <a href={p.github} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--mute)' }}>Source</a>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </Section>
  )
}
