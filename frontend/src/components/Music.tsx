import { useRef, useState } from 'react'
import Section from '@/components/Section'
import { music } from '@/data/portfolio'

export default function Music() {
  const [idx, setIdx] = useState(0)
  const [playing, setPlaying] = useState(false)
  const frameRef = useRef<HTMLIFrameElement>(null)

  // The iframe src is assigned inside the click handler so the browser still
  // counts it as a user gesture and lets Spotify autoplay.
  const pick = (i: number) => {
    setIdx(i)
    setPlaying(true)
    if (frameRef.current) {
      frameRef.current.src = `https://open.spotify.com/embed/track/${music[i].spotifyId}?utm_source=generator&autoplay=1`
    }
  }

  const current = music[idx]

  return (
    <Section id="music" title="On rotation." intro="What I listen to while I work.">
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,360px),1fr))', gap: 20 }}>
        <div className="panel flex flex-col" style={{ padding: 24, gap: 18 }}>
          <div>
            <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.2em', color: 'var(--acc)' }}>
              {playing ? 'NOW PLAYING' : 'SELECT A TRACK'}
            </div>
            <div style={{ fontWeight: 700, fontSize: 22, marginTop: 8, textWrap: 'balance' }}>{current.title}</div>
            <div style={{ fontSize: 15, color: 'var(--mute)', marginTop: 4 }}>{current.artist}</div>
          </div>

          {/* Spotify's own player — the real audio and controls. */}
          <iframe
            ref={frameRef}
            title={`Spotify player — ${current.title}`}
            src="about:blank"
            width="100%"
            height="80"
            frameBorder="0"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
            style={{ borderRadius: 12, border: '1px solid var(--line)', background: 'var(--bg3)' }}
          />

          {!playing && (
            <button onClick={() => pick(idx)} className="btn-primary" style={{ alignSelf: 'flex-start' }}>
              ▶ Play
            </button>
          )}
        </div>

        <div className="panel flex flex-col" style={{ padding: 8, gap: 2, maxHeight: 420, overflowY: 'auto' }}>
          {music.map((t, i) => (
            <button
              key={t.spotifyId}
              onClick={() => pick(i)}
              className="tint-hover"
              style={{
                width: '100%', display: 'grid', gridTemplateColumns: '32px minmax(0,1fr) auto', gap: 14,
                alignItems: 'center', padding: '14px 16px', border: 0, borderRadius: 14,
                background: i === idx ? 'var(--bg3)' : 'transparent',
                color: 'var(--ink)', textAlign: 'left', cursor: 'pointer', fontFamily: "'Archivo',sans-serif",
              }}
            >
              <span className="mono" style={{ fontSize: 12, fontWeight: 500, color: 'var(--acc)' }}>
                {String(i + 1).padStart(2, '0')}
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontWeight: 600, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.title}
                </span>
                <span style={{ display: 'block', fontSize: 13, color: 'var(--mute)', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {t.artist}
                </span>
              </span>
              <span className="mono" style={{ fontSize: 12, color: i === idx && playing ? 'var(--acc)' : 'var(--mute)' }}>
                {i === idx && playing ? '▶' : '♪'}
              </span>
            </button>
          ))}
        </div>
      </div>
    </Section>
  )
}
