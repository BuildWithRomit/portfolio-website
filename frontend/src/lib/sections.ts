/**
 * The single source of truth for section ids, labels and ordering.
 *
 * Four things have to agree about these ids: the `<section id>` each component
 * renders, the nav and command palette, `SECTION_IDS` used by `usePathScroll`,
 * and the `rewrites` in `vercel.json` that make /projects and friends real
 * URLs. Everything but vercel.json reads from here, so adding a section means
 * editing this file and vercel.json — nothing else.
 */

export interface SectionDef {
  id: string
  label: string
  /** Two-digit index shown in the eyebrow above the section title. */
  stage: string
}

export const SECTIONS: readonly SectionDef[] = [
  { id: 'about',      label: 'About',      stage: '01' },
  { id: 'experience', label: 'Experience', stage: '02' },
  { id: 'projects',   label: 'Projects',   stage: '03' },
  { id: 'services',   label: 'Services',   stage: '04' },
  { id: 'stack',      label: 'Stack',      stage: '05' },
  { id: 'research',   label: 'Research',   stage: '06' },
  { id: 'education',  label: 'Education',  stage: '07' },
  { id: 'music',      label: 'Music',      stage: '08' },
  { id: 'contact',    label: 'Contact',    stage: '09' },
] as const

/** Links shown in the pill nav. Contact has its own button; Education and Music
 *  are reachable from the command palette, keeping the nav to the essentials. */
export const NAV_SECTIONS = SECTIONS.filter(
  (s) => s.id !== 'contact' && s.id !== 'education' && s.id !== 'music',
)

/** Frozen so these are referentially stable as hook dependencies. */
export const SECTION_IDS: readonly string[] = Object.freeze(SECTIONS.map((s) => s.id))
export const NAV_IDS: string[] = Object.freeze(NAV_SECTIONS.map((s) => s.id)) as string[]

export function stageLabel(id: string): string {
  const s = SECTIONS.find((x) => x.id === id)
  return s ? `${s.stage} — ${s.label}` : ''
}

/** Scroll a section into view, clearing the sticky header. */
export function scrollToId(id: string) {
  const el = document.getElementById(id)
  if (!el) return
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 80, behavior: 'smooth' })
}
