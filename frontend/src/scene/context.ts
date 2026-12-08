import { createContext, useContext, useEffect, useRef } from 'react'

/**
 * The scene's public surface: what sections may ask of the background canvas.
 * Kept apart from the provider component so neither file mixes components with
 * non-component exports.
 */

export interface FrameInfo {
  /** High-res timestamp from requestAnimationFrame. */
  t: number
  /** Smoothed scroll position, in px. */
  sy: number
  /** Scroll progress through the document, 0–1. */
  prog: number
  light: boolean
  W: number
  H: number
}

export interface PuffSpec {
  x: number
  y: number
  vx?: number
  vy?: number
  r?: number
  /** Growth per frame. */
  g?: number
  max?: number
  a?: number
}

export interface SceneApi {
  /** Expanding ring plus a spray of puffs, in viewport coordinates. */
  burst: (x: number, y: number, k?: number) => void
  /** A single soft puff, in viewport coordinates. */
  puff: (p: PuffSpec) => void
  subscribe: (cb: (f: FrameInfo) => void) => () => void
}

export const SceneContext = createContext<SceneApi | null>(null)

export function useScene(): SceneApi {
  const api = useContext(SceneContext)
  if (!api) throw new Error('useScene must be used inside <SceneProvider>')
  return api
}

/**
 * Run `cb` once per animation frame while the component is mounted.
 *
 * The callback is held in a ref that is refreshed after each render, so a new
 * inline closure every render does not resubscribe — and so the loop keeps
 * running undisturbed no matter how often the component re-renders.
 */
export function useFrame(cb: (f: FrameInfo) => void) {
  const { subscribe } = useScene()
  const ref = useRef(cb)

  useEffect(() => {
    ref.current = cb
  }, [cb])

  useEffect(() => subscribe((f) => ref.current(f)), [subscribe])
}
