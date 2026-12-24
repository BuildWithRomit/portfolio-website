import Section from '@/components/Section'
import { patents, publication } from '@/data/portfolio'

interface Row {
  kind: string
  title: string
  meta: string
  href?: string
}

const ROWS: Row[] = [
  ...patents.map((p, i) => ({
    kind: `Patent 0${i + 1}`,
    title: p.title,
    meta: `${p.description} · Application no. ${p.applicationNo}`,
  })),
  {
    kind: 'Springer',
    title: publication.title,
    meta: publication.venue,
    href: publication.link,
  },
]

export default function Research() {
  return (
    <Section id="research" title="Patents & publications.">
      <div className="flex flex-col" style={{ borderTop: '1px solid var(--line)' }}>
        {ROWS.map((r) => {
          const inner = (
            <>
              <span className="mono" style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.18em', color: 'var(--acc)' }}>
                {r.kind}
              </span>
              <span style={{ minWidth: 0 }}>
                <span style={{ display: 'block', fontWeight: 700, fontSize: 20, textWrap: 'balance' }}>{r.title}</span>
                <span style={{ display: 'block', fontSize: 14, color: 'var(--mute)', marginTop: 6, textWrap: 'pretty' }}>
                  {r.meta}
                </span>
              </span>
              <span style={{ fontSize: 20, color: 'var(--acc)', opacity: r.href ? 1 : 0.25 }}>↗</span>
            </>
          )
          const style: React.CSSProperties = {
            display: 'grid',
            gridTemplateColumns: 'minmax(90px,140px) minmax(0,1fr) auto',
            gap: 24,
            alignItems: 'center',
            padding: '28px 8px',
            borderBottom: '1px solid var(--line)',
            color: 'var(--ink)',
          }
          // Only the publication has somewhere to go; the patents are filings
          // with no public page, so they are rendered as plain rows.
          return r.href ? (
            <a key={r.title} href={r.href} target="_blank" rel="noopener noreferrer" className="row-hover" style={style}>
              {inner}
            </a>
          ) : (
            <div key={r.title} className="row-hover" style={style}>
              {inner}
            </div>
          )
        })}
      </div>
    </Section>
  )
}
