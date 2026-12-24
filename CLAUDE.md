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
npm run build      # tsc -b, vite build → dist/, SSR build, then pre-render into dist/index.html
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

No router. `App.tsx` wraps everything in `ThemeProvider`, renders the `Backdrop` canvas, then stacks every section in one page:

`Navbar → Hero (incl. StatsStrip) → About → Experience → Projects → TechArsenal → Research → Education → Music → Contact → Footer → CommandPalette`

There is deliberately **no Services section** — it made the site read as a freelancer's. `/services` stays in `vercel.json` only so old links land on the page.

The audience is hiring managers, founders and prospective clients, so the design is deliberately **professional and restrained**: deep navy with an ember accent, Archivo (run at `font-stretch: 108%`, sentence case) for headings and JetBrains Mono for small labels. Proof comes first (Experience and Projects right after About). It started life as a gamified "Mission RX-01" launch theme (rockets, orbiting satellites, a flight HUD, a terminal, particle bursts); all of that was removed in Dec 2026 — don't reintroduce it. The original reference build lives in `export/` (untracked).

The hero is a grid (`.hero*` rules in `index.css`): on desktop the pitch is left, the landscape portrait right, and `StatsStrip` spans both columns beneath. Below 960px it stacks as copy → stats → photo (also the DOM order), and below 768px spacing is compressed so heading, both buttons and stats fit on a 390×844 screen. The hero copy was dictated by the owner word for word — don't paraphrase it.

The portrait ships as `assets/portrait/portrait-{800,1280}.{avif,webp}` plus a 1280 JPEG fallback in a `<picture>`; `assets/portfolioDp.jpeg` is the 1600×900 source they were generated from (with Pillow) and is not imported.

**Every figure on the site must be verified by the owner.** The "<500ms latency" claim was removed because it had not been measured in production; don't reintroduce it or add unconfirmed numbers. The employer is **Leap91 Solutions Pvt. Ltd.** (`shortCompany: 'Leap91 Solutions'`), matching LinkedIn.

All content — header, sections, footer — sits in one 1200px column: `--container` in `index.css`, used by `.shell`, `.container` and `.hero`.

### Pre-rendering and hydration

`npm run build` renders the app to HTML at build time: an SSR build of [`src/entry-server.tsx`](frontend/src/entry-server.tsx) into `dist-ssr/`, then [`scripts/prerender.mjs`](frontend/scripts/prerender.mjs) injects it into `dist/index.html` (and fails the build if any `/assets/` URL in the markup is missing from `dist/`). `main.tsx` hydrates when `#root` has children and renders from scratch otherwise (the dev server). Consequences for any component:

- **Render must be identical on the server and in the browser.** Never read `window`, `localStorage`, the viewport size or the theme during render. Responsive layout is CSS media queries (the header has no width state); theme-dependent markup renders both variants and CSS hides one (`.icon-sun`/`.icon-moon`, `.only-dark`/`.only-light`).
- Browser-only work goes in effects. `ThemeProvider`'s initial state may differ from the server's `'dark'`, which is fine only because nothing renders from it until the user acts.

**[`frontend/src/lib/sections.ts`](frontend/src/lib/sections.ts) is the single source of truth for section ids, labels and numbering.** It exports `SECTIONS`, `NAV_SECTIONS`/`NAV_IDS` (desktop nav links — everything except Contact, Education and Music; the menu lists all but Contact), `SECTION_IDS` (for `usePathScroll`), `stageLabel()` (the "02 — Experience" eyebrow), `scrollToId()` and `scrollBehavior()` (smooth unless reduced motion). The nav, the command palette and the eyebrow numbers all read from it, so adding a section means editing this file and `frontend/vercel.json`. **Reordering also means reordering the JSX in `App.tsx`**, which renders sections explicitly.

Most sections render through [`Section.tsx`](frontend/src/components/Section.tsx), which supplies the `<section id>` anchor, the `.shell` max-width frame, the stage eyebrow and the scroll reveal. `About`, `Education`, `Contact` and `Hero` lay themselves out and use the exported `Reveal` directly.

**Sections must not set a background.** The fixed canvas behind them *is* the page background; an opaque section hides it.

### The backdrop

[`frontend/src/scene/Backdrop.tsx`](frontend/src/scene/Backdrop.tsx) is the fixed full-viewport canvas behind every section: a pre-rendered nebula wash and a sparse static starfield in dark mode, a soft daylight gradient in light mode. Nothing animates on its own — the only motion is a gentle scroll parallax, and it redraws only on scroll, resize or theme change (no idle `requestAnimationFrame` loop). There is no longer a scene context, `useFrame`, particle system or pointer effect; keep it that way unless motion is genuinely needed.

The only other motion on the page: the shared fade-in in `Section.tsx`, hover states in `index.css`, the brand mark's spin on hover, the pulsing availability dot, and the theme-toggle circle wipe. All of it is disabled under `prefers-reduced-motion`.

`Reveal` is CSS, not framer-motion (which was removed): after hydration it adds `.reveal-pending` only to elements that start below the fold, and an IntersectionObserver removes it. So the pre-rendered HTML is always fully visible — without JS, with reduced motion, and above the fold.

### Header

Breakpoints are CSS only (`.site-header`, `.nav-*`, `.menu-*` in `index.css`): ≥1024px shows the pill with section links; 768–1023px folds the links into a menu button; <768px is one solid sticky row (logo left, theme + menu right) with Résumé and Get in touch inside the menu. ⌘K is hidden on touch devices, and every header control is 44px on touch screens.

### Data layer

All static content lives in [`frontend/src/data/portfolio.ts`](frontend/src/data/portfolio.ts): `experiences`, `education`, `patents`, `publication`, `projects`, `music`, `stats`, `statReadouts`, `stack`, `services`, `location`, `contactEmail`, `resumeUrl`, `socials`. Content-only changes go here — no component edits needed.

`stats` holds the headline numbers (static strings) rendered in the hero; only owner-verified figures. `education.achievements` is a plain string array.

Caveat: these are plain untyped object literals. [`frontend/src/types/index.ts`](frontend/src/types/index.ts) defines interfaces that look like the contract but **nothing imports it** and several no longer match the data. Read `portfolio.ts` for the real shape; don't trust `types/index.ts`.

### Styling — three layers used together

1. **Tailwind v4 utility classes** for layout primitives only (`flex`, `grid`, `flex-wrap`, `items-center`). Spacing, sizing and gaps are mostly inline, because the design uses exact pixel values from the reference build.
2. **Inline `style={{}}` with CSS custom properties** for all colour, type and spacing (`style={{ color: 'var(--mute)', fontSize: 15 }}`). This is the dominant pattern — nearly every element mixes `className` and `style`. Follow it rather than converting to Tailwind classes.
3. **Semantic classes in [`frontend/src/index.css`](frontend/src/index.css)**: `.shell`, `.panel`, `.panel-solid`, `.card`, `.display`, `.mono`, `.stage`, `.section-title`, `.section-sub`, `.pill`/`.pill-lg`, `.tech-tag`, `.badge`/`.badge-red|green|blue`, `.btn-primary`, `.btn-outline`, `.icon-btn`, `.tile`, `.lift`/`.lift-lg`/`.row-hover`/`.tint-hover`, `.form-input`, `.field-label`, `.container`, `.hero*`, `.stats`/`.stat*`, `.site-header`/`.nav-*`/`.menu-*`, `.reveal`, `.only-dark`/`.only-light`, `.live-dot`. Reuse these before writing new CSS.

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

**`public/favicon.svg` is the rocket alone** — not the lockup and not the mark. The wordmark is unreadable at 16–32px and the orbit ring degrades to a smear, so only the rocket is kept, in a square viewBox fitted to its real bounds plus padding so it fills the tab icon. Two notes if you edit it: the lockup *masks* this rocket where the orbit crosses it and notches the nose, so the mask is dropped here or the holes would be unexplained; and there is no `@font-face` problem to solve any more, since there is no text. Keep its palette in step with `BrandLockup.tsx`.

The PNG favicon fallbacks are the kit's own `png/favicon-32.png` and `-16.png`, which still include the orbit behind the rocket. They only serve browsers that reject SVG favicons, which in practice is almost none; there is no rasteriser in this repo to regenerate rocket-only versions from the SVG.

The square app icons remain for `apple-touch-icon` and the manifest, because iOS and Android crop to a square and add their own rounding.

### Music

[`Music.tsx`](frontend/src/components/Music.tsx) plays through Spotify's embed, driven by the **official iFrame API** (`open.spotify.com/embed/iframe-api/v1`, typed in `global.d.ts`). The controller is created once, ~800px before the section scrolls into view, and every button on the page calls it directly, so one click plays. Don't go back to swapping the iframe `src` on click: Spotify ignores `autoplay=1`, so that reloads the player and forces a second press inside it. The API replaces the node it's given with its iframe, so it gets a `div` React doesn't own. The embed stays visible (Spotify requires it); visitors not signed in to Spotify get 30-second previews. Verified one-click play/switch/pause/resume in Chrome at 390 and 1440; Safari's stricter autoplay rules are untested.

### Contact links

Never use a bare `mailto:` as the only way to email. It silently does nothing on a computer with no mail app configured (the owner's own PC routes `mailto:` to Chrome). The hero's "@" is `EmailMenu` in [`ContactActions.tsx`](frontend/src/components/ContactActions.tsx) — Gmail compose, mail app, copy address — and the Contact email row offers the same three (`emailLinks` in `portfolio.ts`). Discord is an ordinary `socials` entry: profile links need the numeric user ID (`discord.com/users/<id>`), not the username, which is kept as `handle` and shown in the Contact row. `socials` entries render through `SocialIcon` in `icons.tsx`.

### Email

The contact form POSTs JSON to Web3Forms (`api.web3forms.com/submit`) — no backend, no SDK. The access key is hard-coded in [`Contact.tsx`](frontend/src/components/Contact.tsx) on purpose: it is a write-only submit token that ships in the public bundle regardless, and inlining it means a missing env var can't silently break the form the way the previous EmailJS setup could. Two things to preserve when editing: Web3Forms returns HTTP 200 with `{ success: false }` for rejected submissions, so the response body is checked and not just the status; and the hidden `botcheck` honeypot input is read via `FormData` off the form element, which is why `formRef` still exists.

### Conventions

- `@/` maps to `frontend/src/` (declared in both `tsconfig.app.json` and `vite.config.ts` — update both). Imports use `@/...`, not relative paths.
- Body copy meant to be read uses `--body` (brighter than `--mute`, AA on navy and glass); `--mute` is for secondary labels.
- Sections are default-exported function components. Icons are hand-rolled SVG inline, plus `GithubIcon`/`LinkedinIcon` in `components/icons.tsx`. `lucide-react` is still in `package.json` but no longer imported anywhere.
- `cn()` in `lib/utils.ts` (clsx + tailwind-merge) exists but is barely used.
- `noUnusedLocals`/`noUnusedParameters` are on, so dead imports break `npm run build`.
- `npm run lint` is currently **clean**. The ESLint config enforces React Compiler rules: no writing refs or calling impure functions (`performance.now()`, `Math.random()`) during render, and no synchronous `setState` inside an effect. Put such work in an effect or an event handler.
- Backend CORS allows only `http://localhost:5173`, `https://romitx.online`, and `https://www.romitx.online`.

## Deployment

The site is hosted on **Vercel** at **https://romitx.online**, built from this repo by the Vercel GitHub App on every push to `main`. There is no deploy config in the repo — build settings (root directory `frontend`, `npm run build`, output `dist`) live in the Vercel project dashboard, so changing how the site builds means changing it there, not here. Deployments show up as `vercel[bot]` Production entries in the repo's GitHub deployments and as a `Vercel` commit status.

- Don't add `vercel.json` casually: the dashboard settings already work, and a config file would override them and can silently break the monorepo root-directory setting.
- Vite `base` stays the default `/` because the site is served from an apex domain.
- No SPA fallback is needed — the app has no router, only in-page anchor scrolling.
- Section paths (`/contact`, `/projects`, …) are real URLs via `rewrites` in [`frontend/vercel.json`](frontend/vercel.json), which map each to `/`; [`usePathScroll`](frontend/src/hooks/usePathScroll.ts) then scrolls to the matching section on mount. Adding a section means adding it in *both* `vercel.json` and `lib/sections.ts`. `/tech` is kept as a rewrite for links predating the rename of that section to `stack`, but it no longer matches a section id, so it just lands at the top.
- This repo briefly used a GitHub Pages workflow (removed). If you reintroduce one, note that `npm ci` fails on Linux here: the lockfile is generated on Windows, which prunes the Linux-only optional deps of `@tailwindcss/oxide` (`@emnapi/core`, `@emnapi/runtime`). Use `npm install`.
