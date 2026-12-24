import { useEffect, useRef } from 'react'
import { stageLabel } from '@/lib/sections'

/**
 * Shared frame for every section: the id anchor, the max-width shell, the
 * "nn — Name" eyebrow, and a short fade-in as the section scrolls into view.
 *
 * Sections deliberately have no background of their own — the backdrop canvas
 * behind them is the page background, and an opaque section would hide it.
 */

/**
 * Fades its children up once, the first time they scroll into view.
 *
 * The page is pre-rendered, so the hidden state is never in the HTML: it is
 * added here, after hydration, and only to elements that start below the
 * fold. Without JavaScript, with reduced motion, or above the fold, content
 * is simply visible.
 */
export function Reveal({
  children,
  delay = 0,
  className,
  style,
}: {
  children: React.ReactNode
  delay?: number
  className?: string
  style?: React.CSSProperties
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (el.getBoundingClientRect().top < window.innerHeight) return

    el.classList.add('reveal-pending')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        el.classList.remove('reveal-pending')
        io.disconnect()
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={className ? `reveal ${className}` : 'reveal'}
      style={delay ? { ...style, transitionDelay: `${delay}s` } : style}
    >
      {children}
    </div>
  )
}

export default function Section({
  id,
  title,
  intro,
  aside,
  children,
  padding,
}: {
  id: string
  /** Omitted for sections whose heading lives inside their own layout. */
  title?: string
  intro?: string
  /** Rendered opposite the title on wide screens, e.g. an "All posts →" link. */
  aside?: React.ReactNode
  children: React.ReactNode
  padding?: string
}) {
  return (
    <section id={id} className="shell" style={padding ? { padding } : undefined}>
      <Reveal>
        <div className="stage">{stageLabel(id)}</div>
        {title && (
          <div
            className="flex justify-between items-end flex-wrap"
            style={{ gap: 24, marginBottom: 40 }}
          >
            <h2 className="section-title">{title}</h2>
            {aside}
            {intro && !aside && (
              <p className="section-sub" style={{ maxWidth: 440, margin: 0 }}>{intro}</p>
            )}
          </div>
        )}
        {children}
      </Reveal>
    </section>
  )
}
