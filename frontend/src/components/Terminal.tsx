import { useEffect, useRef, useState } from 'react'
import { useTheme } from '@/context/theme'
import { stack, patents, publication } from '@/data/portfolio'
import { SECTION_IDS, scrollToId } from '@/lib/sections'

/** Terminal palette — fixed, because the console keeps its dark chrome in both themes. */
const C = { out: '#E6E8EE', mute: '#8B91A1', acc: '#FF6A2B', ok: '#4ADE9A' }

interface Line {
  text: string
  color: string
}

const BOOT: Line[] = [{ text: 'RX-OS v1.0 · mission console online. type `help`', color: C.mute }]

export default function Terminal() {
  const [lines, setLines] = useState<Line[]>(BOOT)
  const [input, setInput] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  // Command history, walked with ArrowUp.
  const history = useRef<string[]>([])
  const historyIdx = useRef(0)
  const { toggle } = useTheme()

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [lines])

  const run = (raw: string) => {
    const cmd = raw.trim().toLowerCase()
    const out: Line[] = []
    const say = (text: string, color: string = C.out) => out.push({ text, color })

    if (cmd === 'clear') {
      setLines([])
      setInput('')
      return
    }

    if (cmd === 'help') {
      say('commands:', C.mute)
      say('  whoami    mission   stack   patents')
      say('  launch    theme     goto <section>   clear')
    } else if (cmd === 'whoami') {
      say('Romit Kumar Pal', C.acc)
      say('Software Development Engineer & Full Stack AI Engineer.')
      say('Building real-time voice AI & LLM-powered systems.', C.mute)
    } else if (cmd === 'mission') {
      say('MISSION RX-01', C.acc)
      say('objective: make machines that listen, reason and speak in real time.')
    } else if (cmd === 'stack') {
      for (const g of stack) say(`${g.title.padEnd(12)} ${g.items.join(' · ')}`)
    } else if (cmd === 'patents') {
      say(`${patents.length} patents filed · 1 Springer publication`, C.acc)
      for (const p of patents) say(`  ${p.title} — ${p.applicationNo}`)
      say(`  ${publication.linkLabel}`, C.mute)
    } else if (cmd === 'launch') {
      say('T-0 · ignition sequence start', C.acc)
      say('liftoff. go for orbit.', C.ok)
      setTimeout(() => window.scrollTo({ top: 0, behavior: 'smooth' }), 300)
    } else if (cmd === 'theme') {
      toggle()
      say('switched theme.', C.ok)
    } else if (cmd.startsWith('goto ')) {
      const id = cmd.slice(5).trim()
      if (SECTION_IDS.includes(id)) {
        say(`setting course for ${id}…`, C.ok)
        setTimeout(() => scrollToId(id), 300)
      } else {
        say(`unknown section: ${id}`, C.acc)
      }
    } else if (cmd) {
      say(`command not found: ${cmd} — try help`, C.acc)
    }

    setLines((prev) => [...prev, { text: `➜ ~ ${raw}`, color: C.mute }, ...out])
    setInput('')
  }

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      history.current.push(input)
      historyIdx.current = history.current.length
      run(input)
    } else if (e.key === 'ArrowUp' && history.current.length) {
      e.preventDefault()
      historyIdx.current = Math.max(0, historyIdx.current - 1)
      setInput(history.current[historyIdx.current])
    } else if (e.key === 'ArrowDown' && history.current.length) {
      e.preventDefault()
      historyIdx.current = Math.min(history.current.length, historyIdx.current + 1)
      setInput(history.current[historyIdx.current] ?? '')
    }
  }

  return (
    <div className="term" onClick={() => inputRef.current?.focus({ preventScroll: true })}>
      <div className="term-bar">
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3A3F4D' }} />
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#3A3F4D' }} />
        <span style={{ width: 10, height: 10, borderRadius: '50%', background: C.acc }} />
        <span className="mono" style={{ marginLeft: 10, fontSize: 12, fontWeight: 500, color: C.mute }}>
          romit@rx-01: ~/mission-control
        </span>
      </div>
      <div ref={scrollRef} className="term-body">
        {lines.map((l, i) => (
          <div key={i} style={{ whiteSpace: 'pre-wrap', color: l.color }}>{l.text}</div>
        ))}
        <div className="flex" style={{ gap: 8 }}>
          <span style={{ color: C.ok }}>➜</span>
          <span style={{ color: C.acc }}>~</span>
          <input
            ref={inputRef}
            className="term-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={onKey}
            spellCheck={false}
            autoComplete="off"
            aria-label="Mission console input"
          />
        </div>
      </div>
    </div>
  )
}
