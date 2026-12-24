import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App'

/**
 * Build-time render. `scripts/prerender.mjs` calls this after `vite build`
 * and writes the result into dist/index.html, so every word on the page is
 * in the HTML source before any JavaScript runs. main.tsx then hydrates it.
 */
export function render(): string {
  return renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  )
}
