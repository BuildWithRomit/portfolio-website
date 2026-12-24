import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/context/theme'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { NAV_IDS, NAV_SECTIONS, scrollToId } from '@/lib/sections'
import BrandLockup from '@/components/BrandLockup'
import { resumeUrl } from '@/data/portfolio'

/** How long one turn of the brand mark takes, in ms — matches `.brand-mark`. */
const SPIN_MS = 1000

export default function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { theme, toggle } = useTheme()
  const active = useScrollSpy(NAV_IDS)
  const [wide, setWide] = useState(() => window.innerWidth >= 980)
  /** Each increment turns the mark one more full revolution. */
  const [turns, setTurns] = useState(0)
  /** True while a turn is in progress, so hovering mid-spin doesn't queue another. */
  const spinning = useRef(false)

  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 980)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const spin = () => {
    if (spinning.current) return
    spinning.current = true
    setTurns((n) => n + 1)
    setTimeout(() => { spinning.current = false }, SPIN_MS)
  }

  return (
    <header
      className="flex items-center justify-between gap-4 flex-wrap"
      style={{ position: 'sticky', top: 0, zIndex: 20, padding: '16px 24px 0' }}
    >
      {/* The lockup is inlined rather than loaded as an <img> so its wordmark
          renders in real Archivo — see BrandLockup for why. Only the mark
          group spins; the wordmark stays put. */}
      <button
        onClick={() => { spin(); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
        onMouseEnter={spin}
        aria-label="RomitX — back to top"
        className="flex items-center"
        style={{ height: 52, background: 'transparent', border: 0, cursor: 'pointer', color: 'var(--ink)' }}
      >
        <span
          style={{ display: 'block', '--spin': `${turns * 360}deg` } as React.CSSProperties}
        >
          <BrandLockup height={36} markClassName="brand-mark" />
        </span>
      </button>

      <nav
        className="flex items-center flex-wrap justify-center"
        style={{
          gap: 2, padding: 6, border: '1px solid var(--line)', borderRadius: 999,
          background: 'var(--glass)', backdropFilter: 'blur(18px)', WebkitBackdropFilter: 'blur(18px)', maxWidth: '100%',
        }}
      >
        {wide &&
          NAV_SECTIONS.map((s) => {
            const on = active === s.id
            return (
              <button
                key={s.id}
                onClick={() => scrollToId(s.id)}
                style={{
                  font: "500 13px 'Archivo',sans-serif",
                  color: on ? 'var(--ink)' : 'var(--mute)',
                  background: on ? 'var(--bg3)' : 'transparent',
                  border: 0, padding: '8px 10px', borderRadius: 999, cursor: 'pointer', transition: 'all .25s',
                }}
              >
                {s.label}
              </button>
            )
          })}

        <button
          onClick={onOpenPalette}
          className="mono flex items-center"
          aria-label="Open command palette"
          style={{
            gap: 8, marginLeft: 6, fontSize: 12, fontWeight: 500, color: 'var(--mute)',
            background: 'transparent', border: '1px solid var(--line)', borderRadius: 999,
            padding: wide ? '4px' : '4px 4px 4px 12px', cursor: 'pointer',
          }}
        >
          {!wide && 'Menu'}
          <span style={{ padding: '2px 6px', borderRadius: 5, background: 'var(--bg3)', color: 'var(--ink)' }}>⌘K</span>
        </button>

        <button
          onClick={(e) => toggle(e.clientX, e.clientY)}
          title="Toggle theme"
          aria-label="Toggle theme"
          style={{
            width: 34, height: 34, marginLeft: 4, borderRadius: '50%', border: '1px solid var(--line)',
            background: 'transparent', color: 'var(--ink)', cursor: 'pointer', fontSize: 14,
          }}
        >
          {theme === 'light' ? '☾' : '☀'}
        </button>

        {wide && (
          <a
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              marginLeft: 4, font: "600 13px 'Archivo',sans-serif", color: 'var(--ink)',
              border: '1px solid var(--line)', padding: '9px 16px', borderRadius: 999,
            }}
          >
            Résumé
          </a>
        )}

        <button
          onClick={() => scrollToId('contact')}
          style={{
            marginLeft: 4, font: "600 13px 'Archivo',sans-serif", color: 'var(--acc-ink)',
            background: 'var(--acc)', border: 0, padding: '10px 18px', borderRadius: 999, cursor: 'pointer',
          }}
        >
          Get in touch
        </button>
      </nav>
    </header>
  )
}
