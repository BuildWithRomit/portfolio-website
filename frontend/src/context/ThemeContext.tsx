import { useEffect, useState } from 'react'
import { ThemeContext, type Theme } from '@/context/theme'

/**
 * Dark is the default. A first-time visitor gets dark regardless of their OS
 * setting; only an explicit choice stored under localStorage['theme'] overrides
 * it. The matching pre-paint script in index.html applies the same rule before
 * React mounts, so there is no flash of the wrong theme.
 */
function initialTheme(): Theme {
  try {
    return localStorage.getItem('theme') === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(initialTheme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', theme === 'dark' ? '#060B1C' : '#DCE8F4')
    try {
      localStorage.setItem('theme', theme)
    } catch {
      // Private browsing or blocked storage: the theme still applies for this
      // visit, it just will not be remembered.
    }
  }, [theme])

  const toggle = (x?: number, y?: number) => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark'
    const root = document.documentElement
    root.style.setProperty('--tx', `${x ?? window.innerWidth - 120}px`)
    root.style.setProperty('--ty', `${y ?? 40}px`)
    // View transitions are Chromium-only so far; elsewhere the theme simply
    // swaps without the circular wipe.
    if (document.startViewTransition) {
      document.startViewTransition(() => setTheme(next))
    } else {
      setTheme(next)
    }
  }

  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>
}
