# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Structure

Monorepo with two independent sub-projects:

- `frontend/` — React 19 + TypeScript + Vite SPA (single-page portfolio). This is where essentially all the code lives.
- `backend/` — FastAPI app with only `/` and `/health`. **The frontend never calls it** — there is no API client, no fetch to localhost:8000. Treat the backend as a placeholder unless a task explicitly concerns it.

`README.md` contains only the project title; there is no other prose documentation.

## Commands

### Frontend (`cd frontend`)

```bash
npm run dev        # Vite dev server at http://localhost:5173
npm run build      # tsc -b (type-check) then vite build → dist/
npm run lint       # ESLint (flat config, ignores dist/)
npm run preview    # serve the built dist/
npx tsc -b         # type-check only, without building
```

There is no test framework configured (no vitest/jest, no test files). "Verify the change" means `npm run build` + `npm run lint`, or checking in the browser.

### Backend (`cd backend`)

```bash
.\venv\Scripts\Activate.ps1      # Windows PowerShell; venv/ is committed-ignored but present locally
uvicorn app.main:app --reload    # http://localhost:8000
```

## Architecture

### Page composition

No router. `App.tsx` wraps everything in `ThemeProvider` → `SceneProvider`, then stacks every section in one page:

`Navbar → Hero → StatsStrip → About → Services → TechArsenal → Experience → Education → Research → Projects → Music → Contact → Footer → Hud → CommandPalette`

The design is a "Mission RX-01" launch theme: deep-space navy with an ember accent, Archivo (variable width axis, run at `font-stretch: 125%`) for display type and JetBrains Mono for every label and readout. The reference build it came from lives in `export/` (untracked) — `export/code/react-vite/src/App.jsx` is the original single-file version.

**[`frontend/src/lib/sections.ts`](frontend/src/lib/sections.ts) is the single source of truth for section ids, labels and ordering.** It exports `SECTIONS`, `NAV_SECTIONS`/`NAV_IDS` (nav links), `SECTION_IDS` (for `usePathScroll`), `stageLabel()` (the "STAGE 04 — EXPERIENCE" eyebrow) and `scrollToId()`. The nav, the command palette, the HUD and the stage numbers all read from it, so **adding or reordering a section means editing this file and `frontend/vercel.json` — nothing else.** Stage numbers are derived, not hand-written.

Most sections render through [`Section.tsx`](frontend/src/components/Section.tsx), which supplies the `<section id>` anchor, the `.shell` max-width frame, the stage eyebrow and the scroll reveal. `About`, `Education`, `Contact` and `Hero` lay themselves out and use the exported `Reveal` directly.

**Sections must not set a background.** The fixed canvas behind them *is* the page background; an opaque section hides it.

### The scene (background canvas and animation loop)

[`frontend/src/scene/`](frontend/src/scene/) holds the one `requestAnimationFrame` loop on the page.

- `SceneProvider.tsx` owns the fixed full-viewport canvas and draws: nebula and dust layers (pre-rendered offscreen, then tiled and parallaxed), twinkling stars with diffraction spikes, shooting stars, the planet horizon arc, the light-mode morning sky (gradient + sun + drifting clouds), and a particle system.
- `context.ts` holds the context, types and hooks — split out so neither file mixes component and non-component exports (the `react-refresh/only-export-components` lint rule).

Components never start their own loops. They either subscribe with `useFrame(cb)` — called once per frame with `{ t, sy, prog, light, W, H }` — or push particles with `useScene().burst()` / `.puff()`. `useFrame` keeps the callback in a ref refreshed by an effect, so passing a fresh inline closure every render does not resubscribe.

Current `useFrame` consumers: `Hero` (satellite orbits + exhaust), `Navbar` (logo rocket loop), `Experience` (timeline fill), `Music` (equaliser), `Hud` (scroll rail). Scroll-driven DOM is written directly to `style` in the callback, never through React state.

### Data layer

All static content lives in [`frontend/src/data/portfolio.ts`](frontend/src/data/portfolio.ts): `experiences`, `education`, `patents`, `publication`, `projects`, `music`, `stats`, `statReadouts`, `stack`, `services`, `location`, `contactEmail`, `resumeUrl`, `socials`. Content-only changes go here — no component edits needed.

`statReadouts` is the numeric form of `stats` (value + suffix + decimals) used by the counting-up stats strip; `stats` is the older string form and is no longer rendered. `stack` is shared by the Stack section and the terminal's `stack` command.

Caveat: these are plain untyped object literals. [`frontend/src/types/index.ts`](frontend/src/types/index.ts) defines interfaces that look like the contract but **nothing imports it** and several no longer match the data. Read `portfolio.ts` for the real shape; don't trust `types/index.ts`.

### Styling — three layers used together

1. **Tailwind v4 utility classes** for layout primitives only (`flex`, `grid`, `flex-wrap`, `items-center`). Spacing, sizing and gaps are mostly inline, because the design uses exact pixel values from the reference build.
2. **Inline `style={{}}` with CSS custom properties** for all colour, type and spacing (`style={{ color: 'var(--mute)', fontSize: 15 }}`). This is the dominant pattern — nearly every element mixes `className` and `style`. Follow it rather than converting to Tailwind classes.
3. **Semantic classes in [`frontend/src/index.css`](frontend/src/index.css)**: `.shell`, `.panel`, `.panel-solid`, `.card`, `.display`, `.mono`, `.stage`, `.section-title`, `.section-sub`, `.pill`/`.pill-lg`, `.tech-tag`, `.badge`/`.badge-red|green|blue`, `.btn-primary`, `.btn-outline`, `.icon-btn`, `.tile`, `.lift`/`.lift-lg`/`.row-hover`/`.tint-hover`, `.form-input`, `.field-label`, `.orbit`/`.planet`/`.sats`, `.term*`, `.live-dot`. Reuse these before writing new CSS.

**Tokens come in two naming layers, both on `:root`.** The short names are the design's own vocabulary and are what markup uses: `--bg`, `--bg2`, `--bg3`, `--ink`, `--mute`, `--faint`, `--line`, `--acc`, `--acc-h`, `--acc-ink`, `--acc-dim`, `--acc-line`, `--ok`, `--glow`, `--glass`, `--rocket`, `--rocket-dark`. The longer semantic names (`--accent`, `--text`, `--text-muted`, `--border`, `--bg-card`, …) are **aliases** kept so older markup keeps working. Change a value once, in the short name.

### Theming

**Dark is the default on a first visit**, regardless of the OS `prefers-color-scheme` setting. Three things implement this and must stay in agreement:

1. `index.html` ships `<html lang="en" class="dark">`.
2. A pre-paint inline script in `index.html` removes that class only when `localStorage['theme'] === 'light'`. It runs before React so the wrong theme never flashes.
3. `initialTheme()` in `ThemeContext.tsx` applies the same rule.

`index.css` declares dark values on `:root` and overrides them under `:root:not(.dark)` — i.e. **light mode is the override**, the inverse of the usual arrangement. `@custom-variant dark (&:where(.dark, .dark *))` is what makes Tailwind's `dark:` variant follow the class.

`ThemeProvider` lives in `context/ThemeContext.tsx`; the context object and `useTheme()` live in `context/theme.ts` (same split-for-lint reason as the scene). `toggle(x?, y?)` takes click coordinates, sets `--tx`/`--ty` on `<html>`, and runs the swap inside `document.startViewTransition` so the new theme wipes in as a circle from the button — feature-detected, since it is Chromium-only. It also keeps the `theme-color` meta in sync.

### Horizontal overflow

Entrance animations translate on `x`/`y` and can push content past the viewport, so `overflow-x: hidden` is set on both `html` and `body` in `index.css` — keep it when editing global styles.

### Icons and branding

The RomitX brand kit lives in two places, and the distinction matters:

- **[`frontend/public/svg/`](frontend/public/svg/) and [`frontend/public/png/`](frontend/public/png/)** are the live copies, served at `/svg/...` and `/png/...`. `index.html` and `Navbar.tsx` reference these paths, so they must stay in `public/` — move them under `src/` and the URLs break.
- `frontend/src/assets/icon/` is the original drop of the same kit, kept as the source of truth for regenerating. Nothing imports it, so it ships nothing; it is duplicated bytes in the repo and can be deleted once the kit is settled.

Favicons are declared SVG-first (`/favicon.svg`), with `/png/favicon-32.png` and `-16.png` as fallbacks and `/png/apple-touch-icon-180.png` for iOS. `public/site.webmanifest` makes the site installable and points at the 192/512 app icons. The old `fevicon.png` / `fevicon1.png` (2.1 MB between them, and referenced nowhere after the kit landed) were deleted — recover from git history if ever needed.

**The lockup is the logo and the favicon, and it is inlined, not `<img>`-ed.** `romitx-lockup-*.svg` draws its wordmark as live `<text font-family="Archivo">`, and an SVG loaded through `<img>` is an isolated document that cannot fetch web fonts — it would silently fall back to a system sans. So [`BrandLockup.tsx`](frontend/src/components/BrandLockup.tsx) carries the artwork inline as JSX, where it inherits the page's Archivo.

**The lockup's colours are hard-coded to the on-dark palette and must not be tokenised.** `#EDF2FA` ink, `#E0703F` accent, `#060B1C` nozzle, in both themes — the logo is meant to look identical everywhere, which was an explicit decision. The known cost is that `#EDF2FA` against the light-mode sky is about 1.4:1 contrast, so the wordmark is faint in light mode; that was accepted after being raised. Do not "repair" it by switching back to `var(--ink)`. If it ever has to be readable in light mode, put a dark chip behind the lockup, which leaves the artwork untouched. The same fixed palette is in `public/favicon.svg`, which likewise carries no `prefers-color-scheme` block. The `on-light` kit files are therefore unused by the app, and remain only as references for exporting a flat asset.

Only the mark rotates when the logo is hovered or clicked, via the `.brand-mark` class. That class relies on `transform-box: view-box` so `transform-origin: 66px 66px` resolves against the viewBox (the centre of the rocket's orbit). Note that `BrandLockup` wraps the mark in **two** nested `<g>`s on purpose: a CSS `transform` overrides an SVG `transform` attribute on the same element, so the animated class needs its own wrapper or the layout translate is destroyed.

`public/favicon.svg` is the same lockup, hand-maintained as a standalone file. Its one difference from the kit source is a heavier fallback font stack (`Arial Black`, `Impact`), since a favicon is an isolated document and cannot load Archivo. **Edit it alongside `BrandLockup.tsx`; they are two copies of one design.**

`png/favicon-lockup-32.png` is generated from `png/lockup-on-dark.png` for browsers that reject SVG favicons. Be aware the lockup is roughly 4.6:1, so at 32px the artwork is only 7px tall and the wordmark is not legible — this is a known trade-off of using a wide lockup as a favicon, chosen deliberately. The square app icons remain for `apple-touch-icon` and the manifest, because iOS and Android crop to a square.

### Email

The contact form POSTs JSON to Web3Forms (`api.web3forms.com/submit`) — no backend, no SDK. The access key is hard-coded in [`Contact.tsx`](frontend/src/components/Contact.tsx) on purpose: it is a write-only submit token that ships in the public bundle regardless, and inlining it means a missing env var can't silently break the form the way the previous EmailJS setup could. Two things to preserve when editing: Web3Forms returns HTTP 200 with `{ success: false }` for rejected submissions, so the response body is checked and not just the status; and the hidden `botcheck` honeypot input is read via `FormData` off the form element, which is why `formRef` still exists.

### Conventions

- `@/` maps to `frontend/src/` (declared in both `tsconfig.app.json` and `vite.config.ts` — update both). Imports use `@/...`, not relative paths.
- Sections are default-exported function components. Icons are hand-rolled SVG inline, plus `GithubIcon`/`LinkedinIcon` in `components/icons.tsx`. `lucide-react` is still in `package.json` but no longer imported anywhere.
- `framer-motion` is now used only by `Section.tsx`, for the shared reveal. Everything else animates on the canvas or by writing `style` in a `useFrame` callback.
- `cn()` in `lib/utils.ts` (clsx + tailwind-merge) exists but is barely used.
- `noUnusedLocals`/`noUnusedParameters` are on, so dead imports break `npm run build`.
- `npm run lint` is currently **clean**. The ESLint config enforces React Compiler rules: no writing refs or calling impure functions (`performance.now()`, `Math.random()`) during render, and no synchronous `setState` inside an effect. Put such work in an effect, an event handler, or a `useFrame` callback.
- Backend CORS allows only `http://localhost:5173`, `https://romitx.online`, and `https://www.romitx.online`.

## Deployment

The site is hosted on **Vercel** at **https://romitx.online**, built from this repo by the Vercel GitHub App on every push to `main`. There is no deploy config in the repo — build settings (root directory `frontend`, `npm run build`, output `dist`) live in the Vercel project dashboard, so changing how the site builds means changing it there, not here. Deployments show up as `vercel[bot]` Production entries in the repo's GitHub deployments and as a `Vercel` commit status.

- Don't add `vercel.json` casually: the dashboard settings already work, and a config file would override them and can silently break the monorepo root-directory setting.
- Vite `base` stays the default `/` because the site is served from an apex domain.
- No SPA fallback is needed — the app has no router, only in-page anchor scrolling.
- Section paths (`/contact`, `/projects`, …) are real URLs via `rewrites` in [`frontend/vercel.json`](frontend/vercel.json), which map each to `/`; [`usePathScroll`](frontend/src/hooks/usePathScroll.ts) then scrolls to the matching section on mount. Adding a section means adding it in *both* `vercel.json` and `lib/sections.ts`. `/tech` is kept as a rewrite for links predating the rename of that section to `stack`, but it no longer matches a section id, so it just lands at the top.
- This repo briefly used a GitHub Pages workflow (removed). If you reintroduce one, note that `npm ci` fails on Linux here: the lockfile is generated on Windows, which prunes the Linux-only optional deps of `@tailwindcss/oxide` (`@emnapi/core`, `@emnapi/runtime`). Use `npm install`.
