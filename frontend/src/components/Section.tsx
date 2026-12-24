import { motion } from 'framer-motion'
import { stageLabel } from '@/lib/sections'

/**
 * Shared frame for every section: the id anchor, the max-width shell, the
 * "nn — Name" eyebrow, and a short fade-in as the section scrolls into view.
 *
 * Sections deliberately have no background of their own — the backdrop canvas
 * behind them is the page background, and an opaque section would hide it.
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
  return (
    <motion.div
      className={className}
      style={style}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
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
