import { useEffect } from 'react'

/**
 * Makes section paths like /contact behave as real URLs on a router-less SPA.
 *
 * `vercel.json` rewrites each section path to `/`, so the app boots with
 * index.html while the browser keeps the original pathname. This reads that
 * pathname and scrolls to the matching section.
 *
 * `sectionIds` must be a stable reference (declare it at module scope), or the
 * effect re-runs and re-scrolls on every render.
 */
export function usePathScroll(sectionIds: readonly string[]) {
  useEffect(() => {
    const id = window.location.pathname.replace(/^\/+|\/+$/g, '')
    if (!id || !sectionIds.includes(id)) return

    const el = document.getElementById(id)
    if (!el) return

    // Wait for first paint so fonts and images have settled and the target
    // element is at its final offset; jump rather than smooth-scroll, since
    // animating from the top of a long page on load looks like a glitch.
    requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }))
  }, [sectionIds])
}
