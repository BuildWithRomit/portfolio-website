/**
 * The RomitX lockup — rocket-on-orbit mark plus the wordmark.
 *
 * Inlined rather than loaded as `<img src="…svg">` on purpose: the wordmark is
 * live `<text>` in Archivo, and an SVG fetched through `<img>` is an isolated
 * document that cannot load web fonts, so it would fall back to a system sans.
 * Inline, it inherits the page's Archivo.
 *
 * Traced from `src/assets/icon/svg/romitx-lockup-on-dark.svg`. The colours are
 * deliberately hard-coded rather than read from theme tokens: the logo is to
 * look identical in both themes, so the on-dark palette is used throughout.
 *
 * Known trade-off, chosen knowingly: #EDF2FA ink against the light-mode sky is
 * roughly 1.4:1 contrast, so the wordmark is faint in light mode. Do not
 * "fix" this by reintroducing var(--ink) — the consistency is the point. If it
 * ever needs to be readable in light mode, put a dark chip behind the lockup
 * instead, which keeps the artwork unchanged.
 */
export default function BrandLockup({
  height = 36,
  markClassName,
}: {
  height?: number
  /** Applied to the mark group, so the rocket can be animated on its own. */
  markClassName?: string
}) {
  return (
    <svg
      viewBox="0 0 420 140"
      height={height}
      width={height * 3}
      role="img"
      aria-label="RomitX"
      style={{ display: 'block', overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="rx-lockup-flame" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#FF9A4D" />
          <stop offset=".45" stopColor="#F0703A" />
          <stop offset="1" stopColor="#E0603A" stopOpacity="0" />
        </linearGradient>
        {/* Hides the near orbit arc where the rocket crosses it, and notches the
            nose, so the ring reads as passing behind the rocket. */}
        <mask id="rx-lockup-mask" maskUnits="userSpaceOnUse" x="-40" y="-40" width="220" height="220">
          <rect x="-40" y="-40" width="220" height="220" fill="#fff" />
          <g transform="rotate(-24 60 64)">
            <path d="M2 64 A58 20 0 0 0 118 64" fill="none" stroke="#000" strokeWidth="10" />
          </g>
          <g transform="translate(60 56) rotate(30) translate(-50 -50)">
            <circle cx="50" cy="38" r="6" fill="#000" />
          </g>
        </mask>
      </defs>

      {/* Two nested groups on purpose: a CSS `transform` overrides an SVG
          `transform` attribute on the same element, so the animated class gets
          its own wrapper and the layout translate stays untouched inside. */}
      <g className={markClassName}>
      <g transform="translate(6 2)">
        {/* Far half of the orbit */}
        <g transform="rotate(-24 60 64)">
          <ellipse cx="60" cy="64" rx="58" ry="20" fill="none" stroke="#EDF2FA" strokeOpacity="0.4" strokeWidth="3.5" />
        </g>

        {/* Rocket */}
        <g mask="url(#rx-lockup-mask)">
          <g transform="translate(60 56) rotate(30) translate(-50 -50)">
            <path d="M50 4 C61 16 63 30 63 42 L63 74 L37 74 L37 42 C37 30 39 16 50 4Z" fill="#EDF2FA" />
            <path d="M37 54 L25 80 L37 74Z M63 54 L75 80 L63 74Z" fill="#EDF2FA" />
            <path d="M44 74 L56 74 L58.5 81 L41.5 81Z" fill="#060B1C" />
            <path d="M41.5 81 C40 92 44 104 50 120 C56 104 60 92 58.5 81Z" fill="url(#rx-lockup-flame)" />
            <path d="M44 81 C43.5 90 46 99 50 109 C54 99 56.5 90 56 81Z" fill="#FFC27A" />
            <path d="M46.5 81 C46.5 87 48 92 50 97 C52 92 53.5 87 53.5 81Z" fill="#FFF6E6" />
            <path d="M50 100 L51.8 103.5 L50 107 L48.2 103.5Z" fill="#FFF6E6" opacity=".85" />
          </g>
        </g>

        {/* Near half of the orbit, at full accent strength, over the rocket */}
        <g transform="rotate(-24 60 64)">
          <path d="M2 64 A58 20 0 0 0 118 64" fill="none" stroke="#E0703F" strokeWidth="3.5" />
        </g>
      </g>
      </g>

      <text
        x="148"
        y="88"
        fontFamily="'Archivo', sans-serif"
        fontWeight="800"
        fontSize="44"
        style={{ fontStretch: '125%' }}
        fill="#EDF2FA"
      >
        ROMIT<tspan fill="#E0703F">X</tspan>
      </text>
    </svg>
  )
}
