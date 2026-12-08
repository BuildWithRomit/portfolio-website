import { createContext, useContext } from 'react'

export type Theme = 'light' | 'dark'

export interface ThemeCtx {
  theme: Theme
  /** `x`/`y` are the click coordinates the reveal animation grows from. */
  toggle: (x?: number, y?: number) => void
}

// Separated from ThemeContext.tsx so that file exports only its component.
export const ThemeContext = createContext<ThemeCtx>({ theme: 'dark', toggle: () => {} })

export const useTheme = () => useContext(ThemeContext)
