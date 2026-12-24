import { useEffect, useRef, useState } from 'react'
import { DiscordIcon } from '@/components/icons'
import { contactEmail, discordUsername, emailLinks } from '@/data/portfolio'
import { useCopy } from '@/hooks/useCopy'

/**
 * The hero's "@" button. A bare mailto: link silently does nothing on a
 * computer with no mail app set up (Chrome as the handler, no Gmail
 * registration), so it opens a small menu instead: Gmail in the browser, the
 * device's mail app, or copy the address.
 */
export function EmailMenu() {
  const [open, setOpen] = useState(false)
  const [copied, copy] = useCopy()
  const wrapRef = useRef<HTMLDivElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      btnRef.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onDown)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  return (
    <div ref={wrapRef} className="pop-anchor">
      <button
        ref={btnRef}
        onClick={() => setOpen((o) => !o)}
        className="icon-btn"
        title="Email"
        aria-label={`Email ${contactEmail}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls="email-menu"
      >
        <span className="mono" style={{ fontSize: 15, fontWeight: 700 }} aria-hidden="true">@</span>
      </button>
      {open && (
        <div id="email-menu" role="menu" className="pop-menu" aria-label="Email options">
          <div className="pop-head">{contactEmail}</div>
          <a role="menuitem" className="menu-item" href={emailLinks.gmail} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>
            Write in Gmail <span aria-hidden="true" style={{ marginLeft: 'auto', color: 'var(--acc)' }}>↗</span>
          </a>
          <a role="menuitem" className="menu-item" href={emailLinks.mailto} onClick={() => setOpen(false)}>
            Open mail app
          </a>
          <button role="menuitem" className="menu-item" onClick={() => copy(contactEmail)} aria-live="polite">
            {copied ? 'Copied ✓' : 'Copy address'}
          </button>
        </div>
      )}
    </div>
  )
}

/** Discord usernames have no public profile URL, so the button copies the handle. */
export function DiscordButton() {
  const [copied, copy] = useCopy()
  return (
    <div className="pop-anchor">
      <button
        onClick={() => copy(discordUsername)}
        className="icon-btn"
        title={`Discord: ${discordUsername} (click to copy)`}
        aria-label={`Copy Discord username ${discordUsername}`}
      >
        <DiscordIcon size={18} />
      </button>
      <span className={`copied-tip${copied ? ' show' : ''}`} role="status" aria-live="polite">
        {copied ? `Copied ${discordUsername}` : ''}
      </span>
    </div>
  )
}
