export default function Footer() {
  return (
    <footer
      className="flex justify-between flex-wrap"
      style={{
        position: 'relative', zIndex: 1, maxWidth: 1240, margin: '0 auto',
        padding: '28px 24px 48px', gap: 12, borderTop: '1px solid var(--line)',
        fontSize: 13, color: 'var(--mute)',
      }}
    >
      <span>© {new Date().getFullYear()} Romit Kumar Pal</span>
      <span>Designed and built with React &amp; TypeScript</span>
    </footer>
  )
}
