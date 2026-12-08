export default function Footer() {
  return (
    <footer
      className="mono flex justify-between flex-wrap"
      style={{
        position: 'relative', zIndex: 1, maxWidth: 1240, margin: '0 auto',
        padding: '0 24px 48px', gap: 12,
        fontSize: 11, fontWeight: 500, letterSpacing: '0.14em', color: 'var(--mute)',
      }}
    >
      <span>© {new Date().getFullYear()} ROMIT KUMAR PAL · ROMITX</span>
      <span>⌘K TO NAVIGATE · TAP ANYWHERE</span>
    </footer>
  )
}
