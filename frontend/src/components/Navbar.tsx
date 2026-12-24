import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/context/theme'
import { useScrollSpy } from '@/hooks/useScrollSpy'
import { NAV_IDS, NAV_SECTIONS, SECTIONS, scrollToId, scrollBehavior } from '@/lib/sections'
import BrandLockup from '@/components/BrandLockup'
import { resumeUrl } from '@/data/portfolio'

/** How long one turn of the brand mark takes, in ms — matches `.brand-mark`. */
const SPIN_MS = 1000

/** Everything the menu lists: every section except Contact, which is the CTA. */
const MENU_SECTIONS = SECTIONS.filter((s) => s.id !== 'contact')

/**
 * Which controls show at which width is decided entirely in CSS (the
 * `.site-header` / `.nav-*` / `.menu-*` rules in index.css), never by reading
 * the window in render — the page is pre-rendered, and the server has no
 * window to read.
 */
export default function Navbar({ onOpenPalette }: { onOpenPalette: () => void }) {
  const { toggle } = useTheme()
  const active = useScrollSpy(NAV_IDS)
  /** Each increment turns the mark one more full revolution. */
  const [turns, setTurns] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  /** True while a turn is in progress, so hovering mid-spin doesn't queue another. */
  const spinning = useRef(false)
  const headerRef = useRef<HTMLElement>(null)
  const menuBtnRef = useRef<HTMLButtonElement>(null)

  // Close the menu on Escape (returning focus to its button) or on any click outside the header.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      menuBtnRef.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [menuOpen])

  const spin = () => {
    if (spinning.current) return
    spinning.current = true
    setTurns((n) => n + 1)
    setTimeout(() => { spinning.current = false }, SPIN_MS)
  }

  const go = (id: string) => {
    setMenuOpen(false)
    scrollToId(id)
  }

  return (
    <header ref={headerRef} className="site-header">
      <div className="container site-header-row">
        {/* The lockup is inlined rather than loaded as an <img> so its wordmark
            renders in real Archivo — see BrandLockup for why. Only the mark
            group spins; the wordmark stays put. */}
        <button
          onClick={() => { spin(); window.scrollTo({ top: 0, behavior: scrollBehavior() }) }}
          onMouseEnter={spin}
          aria-label="RomitX — back to top"
          className="flex items-center"
          style={{ height: 44, background: 'transparent', border: 0, padding: 0, cursor: 'pointer', color: 'var(--ink)' }}
        >
          <span style={{ display: 'block', '--spin': `${turns * 360}deg` } as React.CSSProperties}>
            <BrandLockup height={36} markClassName="brand-mark" />
          </span>
        </button>

        <nav className="nav-pill" aria-label="Primary">
          <div className="nav-links flex items-center">
            {NAV_SECTIONS.map((s) => (
              <button
                key={s.id}
                onClick={() => go(s.id)}
                className="nav-link"
                aria-current={active === s.id ? 'true' : undefined}
              >
                {s.label}
              </button>
            ))}
          </div>

          <button onClick={onOpenPalette} className="nav-cmdk" aria-label="Open command palette" title="Command palette">
            <span aria-hidden="true">⌘K</span>
          </button>

          <button
            onClick={(e) => toggle(e.clientX, e.clientY)}
            className="nav-icon"
            title="Toggle theme"
            aria-label="Toggle light and dark theme"
          >
            <span className="icon-sun" aria-hidden="true">☀</span>
            <span className="icon-moon" aria-hidden="true">☾</span>
          </button>

          <a href={resumeUrl} target="_blank" rel="noopener noreferrer" className="nav-resume" aria-label="Résumé (opens in a new tab)">
            Résumé
          </a>

          <button onClick={() => go('contact')} className="nav-cta">Get in touch</button>

          <button
            ref={menuBtnRef}
            onClick={() => setMenuOpen((o) => !o)}
            className="nav-icon menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
          >
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
              {menuOpen
                ? <path d="M4 4l10 10M14 4L4 14" />
                : <path d="M2.5 5h13M2.5 9h13M2.5 13h13" />}
            </svg>
          </button>
        </nav>
      </div>

      {menuOpen && (
        <div id="site-menu" className="menu-panel" role="menu">
          {MENU_SECTIONS.map((s) => (
            <button key={s.id} role="menuitem" className="menu-item" onClick={() => go(s.id)}>
              {s.label}
            </button>
          ))}
          <a
            role="menuitem"
            href={resumeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="menu-item menu-mobile-only"
            onClick={() => setMenuOpen(false)}
          >
            Résumé ↗
          </a>
          <button role="menuitem" className="nav-cta menu-mobile-only" style={{ justifyContent: 'center' }} onClick={() => go('contact')}>
            Get in touch
          </button>
        </div>
      )}
    </header>
  )
}
