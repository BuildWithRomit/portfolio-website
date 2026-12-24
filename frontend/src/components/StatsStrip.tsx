import { stats } from '@/data/portfolio'

/** The four headline numbers directly under the hero. */
export default function StatsStrip() {
  return (
    <section className="shell" style={{ padding: '8px 24px 64px' }}>
      <div
        className="panel"
        style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', overflow: 'hidden' }}
      >
        {stats.map((s, i) => (
          <div
            key={s.label}
            style={{
              padding: '24px 26px',
              // No divider after the last cell; the wrap point moves with the
              // grid, so a right border on every cell is the closest we get.
              borderRight: i === stats.length - 1 ? 'none' : '1px solid var(--line)',
            }}
          >
            <div className="display" style={{ fontSize: 36 }}>{s.value}</div>
            <div style={{ fontSize: 14, color: 'var(--mute)', marginTop: 8 }}>{s.label}</div>
          </div>
        ))}
      </div>
    </section>
  )
}
