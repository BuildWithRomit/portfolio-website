import { useEffect, useRef, useState } from 'react'
import { GithubIcon, LinkedinIcon } from '@/components/icons'
import { socials, contactEmail, resumeUrl } from '@/data/portfolio'
import { useFrame, useScene } from '@/scene/context'
import { scrollToId } from '@/lib/sections'
import planetPhoto from '@/assets/romit.png'

const ROLES = [
  'Voice AI Architect',
  'Full Stack AI Engineer',
  'Software Development Engineer',
  'Real-time LLM systems',
]

/** Per satellite: [radiusX ratio, radiusY ratio, orbit tilt in degrees, angular speed]. */
const ORBITS: ReadonlyArray<readonly [number, number, number, number]> = [
  [0.48, 0.24, -12, 0.0006],
  [0.36, 0.40, 18, -0.0004],
  [0.48, 0.24, -12, 0.0006],
]

function SocialGlyph({ icon }: { icon: string }) {
  if (icon === 'github') return <GithubIcon size={19} />
  if (icon === 'linkedin') return <LinkedinIcon size={19} />
  return <span className="mono" style={{ fontSize: 12, fontWeight: 700 }}>&lt;/&gt;</span>
}

export default function Hero() {
  const [typed, setTyped] = useState('')
  const orbitRef = useRef<HTMLDivElement>(null)
  const satsRef = useRef<HTMLDivElement>(null)
  // Tapping the orbit kicks the satellites into a faster sweep that decays.
  const boost = useRef(0)
  const { burst, puff } = useScene()

  // Typed roles. The cursor state lives in the closure, not in React state, so
  // the interval is created once and never restarts mid-word.
  useEffect(() => {
    let role = 0
    let chars = 0
    let deleting = false
    const id = setInterval(() => {
      const word = ROLES[role]
      if (!deleting) {
        chars++
        // Overshoot the length to hold the finished word on screen for a beat.
        if (chars > word.length + 14) deleting = true
      } else {
        chars -= 2
        if (chars <= 0) {
          chars = 0
          deleting = false
          role = (role + 1) % ROLES.length
        }
      }
      setTyped(word.slice(0, Math.min(chars, word.length)))
    }, 60)
    return () => clearInterval(id)
  }, [])

  useFrame(({ t }) => {
    const orbit = orbitRef.current
    const sats = satsRef.current
    if (!orbit || !sats) return

    boost.current *= 0.97
    const w = orbit.clientWidth
    const h = orbit.clientHeight

    for (let i = 0; i < sats.children.length; i++) {
      const [rx, ry, tilt, baseSpeed] = ORBITS[i]
      // Only the two satellites sharing the outer orbit respond to a tap.
      const speed = i === 1 ? baseSpeed : baseSpeed + boost.current * 0.01
      const ang = t * speed + i * 2.1
      const rad = (tilt * Math.PI) / 180
      const ex = Math.cos(ang) * w * rx
      const ey = Math.sin(ang) * h * ry
      const x = w / 2 + ex * Math.cos(rad) - ey * Math.sin(rad)
      const y = h / 2 + ex * Math.sin(rad) + ey * Math.cos(rad)

      const el = sats.children[i] as HTMLElement
      // A positive sine puts the satellite on the near half of the orbit.
      const front = Math.sin(ang) > 0
      el.style.left = `${x}px`
      el.style.top = `${y - 6}px`
      el.style.zIndex = front ? '4' : '0'
      el.style.opacity = front ? '1' : '0.4'

      if (i === 0) {
        // Aim the rocket along its velocity vector and trail exhaust behind it.
        const tx = -Math.sin(ang) * w * rx * Math.sign(speed)
        const ty = Math.cos(ang) * h * ry * Math.sign(speed)
        const vx = tx * Math.cos(rad) - ty * Math.sin(rad)
        const vy = tx * Math.sin(rad) + ty * Math.cos(rad)
        const m = Math.hypot(vx, vy) || 1
        el.style.top = `${y}px`
        el.style.transform =
          `translate(-50%,-50%) rotate(${(Math.atan2(vy, vx) * 180) / Math.PI + 90}deg) scale(${front ? 1 : 0.75})`
        if (front && Math.random() < 0.7) {
          const box = sats.getBoundingClientRect()
          puff({
            x: box.left + x - (vx / m) * 16,
            y: box.top + y - (vy / m) * 16,
            vx: (-vx / m) * 0.4,
            vy: (-vy / m) * 0.4,
            r: 2.5, g: 0.18, max: 55, a: 0.35,
          })
        }
      }
    }
  })

  const kick = (e: React.MouseEvent) => {
    e.stopPropagation()
    boost.current = 1
    burst(e.clientX, e.clientY, 1.4)
  }

  return (
    <section
      id="top"
      className="flex flex-col items-center justify-center text-center"
      style={{
        position: 'relative', zIndex: 1, maxWidth: 1240, margin: '0 auto',
        padding: '48px 24px 40px', minHeight: 'calc(100vh - 140px)', boxSizing: 'border-box',
      }}
    >
      {/* Orbital system — the photo is the planet */}
      <div ref={orbitRef} className="orbit" onClick={kick} title="Tap to boost">
        <svg viewBox="0 0 560 300" style={{ zIndex: 1 }} aria-hidden="true">
          <ellipse cx="280" cy="150" rx="270" ry="70" fill="none" stroke="var(--line)" strokeWidth="1.2" transform="rotate(-12 280 150)" />
          <ellipse cx="280" cy="150" rx="200" ry="120" fill="none" stroke="var(--line)" strokeWidth="1" strokeDasharray="3 6" transform="rotate(18 280 150)" />
        </svg>

        <div className="planet">
          <img src={planetPhoto} alt="Romit Kumar Pal" width={190} height={190} />
          <div className="shade" />
          <div className="atmo" />
        </div>

        {/* The near half of the outer orbit, redrawn over the planet so the ring
            reads as passing in front of it. */}
        <svg viewBox="0 0 560 300" style={{ zIndex: 3, pointerEvents: 'none' }} aria-hidden="true">
          <defs>
            <clipPath id="orbit-front-half">
              <rect x="0" y="150" width="560" height="200" />
            </clipPath>
          </defs>
          <g transform="rotate(-12 280 150)">
            <ellipse cx="280" cy="150" rx="270" ry="70" fill="none" stroke="var(--ink)" strokeOpacity="0.28" strokeWidth="1.2" clipPath="url(#orbit-front-half)" />
          </g>
        </svg>

        <div ref={satsRef} className="sats" aria-hidden="true">
          <span className="rocket">
            <svg viewBox="0 0 16 34" style={{ width: '100%', height: '100%', overflow: 'visible' }}>
              <path d="M8 0 C12 4 12.5 9 12.5 13 L12.5 26 L3.5 26 L3.5 13 C3.5 9 4 4 8 0Z" fill="var(--ink)" />
              <rect x="3.5" y="11" width="9" height="2.5" fill="var(--acc)" />
              <path d="M3.5 20 L0 28 L3.5 26Z M12.5 20 L16 28 L12.5 26Z" fill="var(--ink)" />
              <path d="M5 26 L11 26 L8 34Z" fill="#FFB36B" />
            </svg>
          </span>
          <span><span className="dot" />LLM</span>
          <span><span className="dot" />VOICE</span>
        </div>
      </div>

      <div className="mono" style={{ marginTop: 30, fontSize: 11, fontWeight: 500, letterSpacing: '0.24em', color: 'var(--acc)' }}>
        MISSION RX-01 · SOFTWARE DEV ENGINEER
      </div>

      <h1 className="display" style={{ fontSize: 'clamp(52px,10vw,150px)', margin: '18px 0 0', lineHeight: 0.88 }}>
        Romit Pal<span style={{ color: 'var(--acc)' }}>.</span>
      </h1>

      <div
        className="mono flex items-center"
        style={{ marginTop: 22, fontSize: 'clamp(13px,3.2vw,17px)', gap: 10, minHeight: 26, whiteSpace: 'nowrap' }}
      >
        <span style={{ color: 'var(--acc)' }}>▲</span>
        <span>{typed}</span>
        <span style={{ width: 9, height: 19, background: 'var(--acc)', animation: 'blink 1s steps(1) infinite', flex: 'none' }} />
      </div>

      <div className="flex flex-wrap justify-center items-center" style={{ gap: 10, marginTop: 30 }}>
        <button onClick={() => scrollToId('projects')} className="btn-primary">View Projects →</button>
        <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">Resume ↓</a>
        {socials.map((s) => (
          <a key={s.label} href={s.url} target="_blank" rel="noopener noreferrer" title={s.label} aria-label={s.label} className="icon-btn">
            <SocialGlyph icon={s.icon} />
          </a>
        ))}
        <a href={`mailto:${contactEmail}`} title="Email" aria-label="Email" className="icon-btn">
          <span className="mono" style={{ fontSize: 15, fontWeight: 700 }}>@</span>
        </a>
      </div>
    </section>
  )
}
