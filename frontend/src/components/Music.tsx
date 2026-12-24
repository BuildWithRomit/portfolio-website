import { useEffect, useRef, useState } from 'react'
import Section from '@/components/Section'
import { music } from '@/data/portfolio'

const API_SRC = 'https://open.spotify.com/embed/iframe-api/v1'

type Status = 'idle' | 'loading' | 'playing' | 'paused'

/** One shared load of Spotify's iFrame API script, however many times it is asked for. */
let apiPromise: Promise<SpotifyIFrameAPI> | null = null
function loadSpotifyApi(): Promise<SpotifyIFrameAPI> {
  if (apiPromise) return apiPromise
  apiPromise = new Promise((resolve, reject) => {
    window.onSpotifyIframeApiReady = resolve
    const s = document.createElement('script')
    s.src = API_SRC
    s.async = true
    s.onerror = () => {
      apiPromise = null
      reject(new Error('Spotify iFrame API failed to load'))
    }
    document.body.appendChild(s)
  })
  return apiPromise
}

const uriOf = (i: number) => `spotify:track:${music[i].spotifyId}`
const fmt = (ms: number) => {
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}

function PlayIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  )
}
function PauseIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x="5" y="4" width="5" height="16" rx="1.5" />
      <rect x="14" y="4" width="5" height="16" rx="1.5" />
    </svg>
  )
}
function SkipIcon({ back = false }: { back?: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={back ? { transform: 'scaleX(-1)' } : undefined}>
      <path d="M5 5.2v13.6a1 1 0 0 0 1.53.85L16 13.6V18a1 1 0 0 0 2 0V6a1 1 0 0 0-2 0v4.4L6.53 4.35A1 1 0 0 0 5 5.2Z" />
    </svg>
  )
}

/**
 * Plays through Spotify's own embed, driven by the official iFrame API.
 *
 * The embed is created once, before the section scrolls into view, and every
 * control on the page calls the controller directly — so a single click on
 * Play or on a track starts the music. (The old version swapped the iframe's
 * src on click, which reloaded the player and left the visitor to press play
 * again inside it.) Spotify's own play button stays visible and in sync, since
 * state comes back through `playback_update`.
 */
export default function Music() {
  const [idx, setIdx] = useState(0)
  const [status, setStatus] = useState<Status>('idle')
  const [failed, setFailed] = useState(false)
  const [times, setTimes] = useState({ position: 0, duration: 0 })
  const hostRef = useRef<HTMLDivElement>(null)
  const fillRef = useRef<HTMLDivElement>(null)
  const ctrl = useRef<SpotifyEmbedController | null>(null)
  /** Track index the embed currently holds. */
  const loaded = useRef(0)
  /** A play was asked for before the embed could take it; honour it on `ready`. */
  const pendingPlay = useRef(false)
  /** While a new track loads, Spotify still reports the old one as paused; ignore that until this time. */
  const settleUntil = useRef(0)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Create the controller once, shortly before the section is reached, so the
  // script and embed are already loaded by the time anyone presses play.
  useEffect(() => {
    const host = hostRef.current
    if (!host) return
    let cancelled = false
    let controller: SpotifyEmbedController | null = null
    // The API replaces the element it is given with its iframe, so hand it a
    // node React doesn't own.
    const mount = document.createElement('div')
    host.appendChild(mount)

    const start = () => {
      loadSpotifyApi()
        .then((api) => {
          if (cancelled) return
          api.createController(mount, { uri: uriOf(loaded.current), width: '100%', height: 80 }, (c) => {
            if (cancelled) {
              c.destroy()
              return
            }
            controller = c
            ctrl.current = c
            c.addListener('ready', () => {
              if (!pendingPlay.current) return
              pendingPlay.current = false
              c.play()
            })
            c.addListener('playback_update', ({ data }) => {
              if (data.isPaused) {
                if (performance.now() >= settleUntil.current) setStatus('paused')
              } else {
                setStatus(data.isBuffering && data.position === 0 ? 'loading' : 'playing')
              }
              setTimes({ position: data.position, duration: data.duration })
              if (fillRef.current) {
                fillRef.current.style.width = data.duration ? `${(data.position / data.duration) * 100}%` : '0%'
              }
            })
            if (pendingPlay.current) {
              pendingPlay.current = false
              c.play()
            }
          })
        })
        .catch(() => {
          if (!cancelled) setFailed(true)
        })
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        io.disconnect()
        start()
      },
      { rootMargin: '800px 0px' },
    )
    io.observe(host)

    return () => {
      cancelled = true
      io.disconnect()
      if (settleTimer.current) clearTimeout(settleTimer.current)
      controller?.destroy()
      ctrl.current = null
      host.replaceChildren()
    }
  }, [])

  /** Start track `i`, or toggle it if it is the one already loaded. One call, one click. */
  const playTrack = (i: number) => {
    const c = ctrl.current
    if (i === loaded.current && status !== 'idle') {
      if (!c) return
      if (status === 'playing' || status === 'loading') c.pause()
      else c.resume()
      return
    }
    setIdx(i)
    setStatus('loading')
    settleUntil.current = performance.now() + 2500
    // If the browser refuses to start playback, fall back to a paused state so
    // the button offers Play again instead of spinning forever.
    if (settleTimer.current) clearTimeout(settleTimer.current)
    settleTimer.current = setTimeout(() => setStatus((st) => (st === 'loading' ? 'paused' : st)), 6000)
    setTimes({ position: 0, duration: 0 })
    if (fillRef.current) fillRef.current.style.width = '0%'
    const switching = i !== loaded.current
    loaded.current = i
    if (!c) {
      // Embed not ready yet (very fast scroll): it starts on `ready`.
      pendingPlay.current = true
      return
    }
    if (switching) {
      pendingPlay.current = true
      c.loadUri(uriOf(i))
    }
    c.play()
  }

  const step = (d: number) => playTrack((idx + d + music.length) % music.length)
  const current = music[idx]
  const active = status === 'playing' || status === 'loading'
  const label = { idle: 'Ready to play', loading: 'Loading…', playing: 'Now playing', paused: 'Paused' }[status]

  return (
    <Section id="music" title="On rotation." intro="What I listen to while I work. One tap on any track plays it.">
      <div className="music">
        <div className="panel music-player">
          <div className="flex items-center" style={{ gap: 18 }}>
            <button
              className="music-play"
              onClick={() => playTrack(idx)}
              aria-label={active ? `Pause ${current.title}` : `Play ${current.title} by ${current.artist}`}
              disabled={failed}
            >
              {active ? <PauseIcon size={22} /> : <PlayIcon size={22} />}
            </button>
            <div style={{ minWidth: 0 }}>
              <div className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.16em', color: 'var(--acc)', textTransform: 'uppercase' }} aria-live="polite">
                {label}
              </div>
              <div style={{ fontWeight: 700, fontSize: 22, marginTop: 4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {current.title}
              </div>
              <div style={{ fontSize: 15, color: 'var(--mute)', marginTop: 2 }}>{current.artist}</div>
            </div>
          </div>

          <div>
            <div className="music-progress" aria-hidden="true"><div ref={fillRef} /></div>
            <div className="mono flex justify-between" style={{ fontSize: 11, color: 'var(--faint)', marginTop: 6 }}>
              <span>{fmt(times.position)}</span>
              <span>{times.duration ? fmt(times.duration) : '–:––'}</span>
            </div>
          </div>

          <div className="flex items-center" style={{ gap: 8 }}>
            <button className="icon-btn" onClick={() => step(-1)} aria-label="Previous track" disabled={failed}><SkipIcon back /></button>
            <button className="icon-btn" onClick={() => step(1)} aria-label="Next track" disabled={failed}><SkipIcon /></button>
            <span style={{ fontSize: 13, color: 'var(--faint)', marginLeft: 6 }}>
              Track {idx + 1} of {music.length}
            </span>
          </div>

          {/* Spotify's player: the actual audio. Kept visible, as Spotify requires. */}
          <div ref={hostRef} className="music-embed" />

          <p style={{ fontSize: 12, lineHeight: 1.5, color: 'var(--faint)', margin: 0 }}>
            {failed
              ? 'Spotify could not be reached. Check your connection or any content blocker, then reload.'
              : 'Plays through Spotify. Full tracks if you’re signed in to Spotify in this browser, otherwise a 30-second preview.'}
          </p>
        </div>

        <ol className="panel music-list">
          {music.map((t, i) => {
            const isCurrent = i === idx && status !== 'idle'
            const isActive = isCurrent && active
            return (
              <li key={t.spotifyId}>
                <button
                  onClick={() => playTrack(i)}
                  className="music-row"
                  aria-current={isCurrent ? 'true' : undefined}
                  aria-label={isActive ? `Pause ${t.title}` : `Play ${t.title} by ${t.artist}`}
                  disabled={failed}
                >
                  <span className="music-row-icon" aria-hidden="true">
                    {isActive ? <PauseIcon size={14} /> : <span className="music-row-num">{String(i + 1).padStart(2, '0')}</span>}
                    {!isActive && <span className="music-row-play"><PlayIcon size={14} /></span>}
                  </span>
                  <span style={{ minWidth: 0 }}>
                    <span className="music-row-title">{t.title}</span>
                    <span className="music-row-artist">{t.artist}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
    </Section>
  )
}
