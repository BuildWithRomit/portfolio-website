import { useEffect, useMemo, useRef, useState } from 'react'
import { useTheme } from '@/context/theme'
import { SECTIONS, scrollToId, scrollBehavior } from '@/lib/sections'
import { resumeUrl } from '@/data/portfolio'

interface Command {
  label: string
  kind: 'SECTION' | 'ACTION'
  run: () => void
}

/**
 * ⌘K / Ctrl-K navigator. Mounted only while open — App renders it
 * conditionally — so its query and selection start fresh on every open without
 * needing an effect to reset them.
 */
export default function CommandPalette({ onClose }: { onClose: () => void }) {
  const [query, setQuery] = useState('')
  const [sel, setSel] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const { theme, toggle } = useTheme()

  const commands = useMemo<Command[]>(
    () => [
      ...SECTIONS.map((s) => ({
        label: s.label,
        kind: 'SECTION' as const,
        run: () => scrollToId(s.id),
      })),
      {
        label: 'Back to top',
        kind: 'ACTION',
        run: () => window.scrollTo({ top: 0, behavior: scrollBehavior() }),
      },
      {
        label: theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode',
        kind: 'ACTION',
        run: () => toggle(),
      },
      {
        label: 'Open resume',
        kind: 'ACTION',
        run: () => window.open(resumeUrl, '_blank', 'noopener,noreferrer'),
      },
    ],
    [theme, toggle],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? commands.filter((c) => c.label.toLowerCase().includes(q)) : commands
  }, [commands, query])

  // Clamp rather than reset, so the highlight survives a narrowing query.
  const index = Math.min(sel, Math.max(0, filtered.length - 1))

  useEffect(() => {
    const id = setTimeout(() => inputRef.current?.focus(), 30)
    return () => clearTimeout(id)
  }, [])

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setSel(Math.min(index + 1, filtered.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setSel(Math.max(index - 1, 0))
    } else if (e.key === 'Enter' && filtered[index]) {
      e.preventDefault()
      filtered[index].run()
      onClose()
    }
  }

  return (
    <div
      onClick={onClose}
      role="presentation"
      style={{
        position: 'fixed', inset: 0, zIndex: 50, background: 'rgba(0,0,0,0.45)',
        backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
        display: 'flex', justifyContent: 'center', paddingTop: '14vh',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        style={{
          width: 'min(92vw,560px)', height: 'fit-content', background: 'var(--bg2)',
          borderRadius: 18, border: '1px solid var(--line)',
          boxShadow: '0 40px 80px rgba(0,0,0,0.5)', overflow: 'hidden',
        }}
      >
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSel(0) }}
          onKeyDown={onKey}
          placeholder="Jump to a section or action…"
          aria-label="Search sections and actions"
          style={{
            width: '100%', boxSizing: 'border-box', border: 0, borderBottom: '1px solid var(--line)',
            background: 'transparent', padding: '18px 20px',
            font: "500 16px 'Archivo',sans-serif", color: 'var(--ink)', outline: 'none',
          }}
        />
        <div style={{ padding: 8, maxHeight: 360, overflow: 'auto' }}>
          {filtered.length === 0 && (
            <div className="mono" style={{ padding: '14px', fontSize: 13, color: 'var(--mute)' }}>No matches.</div>
          )}
          {filtered.map((c, i) => (
            <div
              key={c.label}
              onMouseEnter={() => setSel(i)}
              onClick={() => { c.run(); onClose() }}
              className="flex justify-between items-center"
              style={{
                padding: '12px 14px', borderRadius: 10, cursor: 'pointer',
                background: i === index ? 'var(--acc)' : 'transparent',
                color: i === index ? 'var(--acc-ink)' : 'var(--ink)',
              }}
            >
              <span style={{ fontSize: 15, fontWeight: 500 }}>{c.label}</span>
              <span className="mono" style={{ fontSize: 10, fontWeight: 500, letterSpacing: '0.14em', opacity: 0.8 }}>
                {c.kind}
              </span>
            </div>
          ))}
        </div>
        <div
          className="mono flex"
          style={{ gap: 16, padding: '10px 16px', borderTop: '1px solid var(--line)', fontSize: 11, fontWeight: 500, color: 'var(--mute)' }}
        >
          <span>↑↓ navigate</span>
          <span>↵ select</span>
          <span>esc close</span>
        </div>
      </div>
    </div>
  )
}
