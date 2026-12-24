import { stats } from '@/data/portfolio'

/**
 * The headline numbers. Rendered inside the hero (see Hero.tsx), where CSS
 * places it full width under both columns on desktop and between the copy
 * and the photo on narrow screens.
 */
export default function StatsStrip({ className }: { className?: string }) {
  return (
    <dl className={`panel stats ${className ?? ''}`} style={{ margin: 0 }}>
      {stats.map((s) => (
        <div key={s.label} className="stat">
          <dt className="stat-label" style={{ order: 2 }}>{s.label}</dt>
          <dd className="display stat-value" style={{ margin: 0, order: 1 }}>{s.value}</dd>
        </div>
      ))}
    </dl>
  )
}
