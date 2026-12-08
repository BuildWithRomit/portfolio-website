import { useEffect, useState } from 'react'
import { ThemeProvider } from '@/context/ThemeContext'
import { SceneProvider } from '@/scene/SceneProvider'
import { usePathScroll } from '@/hooks/usePathScroll'
import { SECTION_IDS } from '@/lib/sections'
import Navbar         from '@/components/Navbar'
import Hero           from '@/components/Hero'
import StatsStrip     from '@/components/StatsStrip'
import About          from '@/components/About'
import Services       from '@/components/Services'
import TechArsenal    from '@/components/TechArsenal'
import Experience     from '@/components/Experience'
import Education      from '@/components/Education'
import Research       from '@/components/Research'
import Projects       from '@/components/Projects'
import Music          from '@/components/Music'
import Contact        from '@/components/Contact'
import Footer         from '@/components/Footer'
import Hud            from '@/components/Hud'
import CommandPalette from '@/components/CommandPalette'

/**
 * Still a single page with no router: every section is stacked in order and
 * navigation is in-page scrolling. `usePathScroll` plus the rewrites in
 * vercel.json are what make /projects and friends real URLs.
 */
function Page() {
  usePathScroll(SECTION_IDS)
  const [paletteOpen, setPaletteOpen] = useState(false)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((o) => !o)
      }
      if (e.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  return (
    <div style={{ position: 'relative', minHeight: '100vh', color: 'var(--ink)', overflowX: 'hidden' }}>
      <Navbar onOpenPalette={() => setPaletteOpen(true)} />
      <main>
        <Hero />
        <StatsStrip />
        <About />
        <Services />
        <TechArsenal />
        <Experience />
        <Education />
        <Research />
        <Projects />
        <Music />
        <Contact />
      </main>
      <Footer />
      <Hud />
      {paletteOpen && <CommandPalette onClose={() => setPaletteOpen(false)} />}
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <SceneProvider>
        <Page />
      </SceneProvider>
    </ThemeProvider>
  )
}
