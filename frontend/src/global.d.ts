/// <reference types="vite/client" />

// View Transitions API. Chromium-only at the time of writing and not yet in
// TypeScript's DOM lib, so the theme toggle feature-detects it.
interface Document {
  startViewTransition?: (callback: () => void) => { finished: Promise<void> }
}

// Spotify iFrame API (https://developer.spotify.com/documentation/embeds/references/iframe-api).
// Loaded at runtime from open.spotify.com by the Music section; only the parts it uses are typed.
interface SpotifyPlaybackUpdate {
  data: { isPaused: boolean; isBuffering: boolean; duration: number; position: number }
}
interface SpotifyEmbedController {
  loadUri(uri: string): void
  play(): void
  pause(): void
  resume(): void
  togglePlay(): void
  destroy(): void
  addListener(event: 'ready', cb: () => void): void
  addListener(event: 'playback_update', cb: (e: SpotifyPlaybackUpdate) => void): void
}
interface SpotifyIFrameAPI {
  createController(
    el: HTMLElement,
    options: { uri: string; width?: string | number; height?: string | number },
    cb: (controller: SpotifyEmbedController) => void,
  ): void
}
interface Window {
  onSpotifyIframeApiReady?: (api: SpotifyIFrameAPI) => void
}
