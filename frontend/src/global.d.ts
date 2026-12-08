/// <reference types="vite/client" />

// View Transitions API. Chromium-only at the time of writing and not yet in
// TypeScript's DOM lib, so the theme toggle feature-detects it.
interface Document {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> }
}
