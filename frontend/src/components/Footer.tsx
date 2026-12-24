export default function Footer() {
  return (
    <footer
      className="container"
      style={{ position: 'relative', zIndex: 1, paddingBottom: 48 }}
    >
      <div
        className="flex justify-between flex-wrap"
        style={{ paddingTop: 28, gap: 12, borderTop: '1px solid var(--line)', fontSize: 13, color: 'var(--mute)' }}
      >
        {/* Pre-rendered at build time; the year may legitimately differ by load time. */}
        <span suppressHydrationWarning>© {new Date().getFullYear()} Romit Kumar Pal</span>
        <span>Designed and built with React &amp; TypeScript</span>
      </div>
    </footer>
  )
}
