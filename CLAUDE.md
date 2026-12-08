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

No router. `App.tsx` wraps everything in `ThemeProvider` and renders every section stacked in one page, in this order:

`Navbar → Hero → About → TechArsenal → Experience → Education → Research → Projects → Music → Contact → Footer`

Each section component owns its own `<section id="...">` anchor (`about`, `tech`, `experience`, `education`, `research`, `projects`, `music`, `contact`). Those ids are the coupling point for navigation.

**Navbar has two independent arrays that must be kept in sync** with each other and with the section ids: `NAV_LINKS` (labels + hrefs) and the id array passed to `useScrollSpy`. They are already slightly out of sync (`tech` is a nav link but is absent from the scroll-spy list, so the Stack link never highlights) — if you touch section ids or ordering, update both.

Section headers render a hand-written number in the eyebrow (e.g. `08 — Contact`). Reordering sections means renumbering these by hand.

### Data layer

All static content lives in [`frontend/src/data/portfolio.ts`](frontend/src/data/portfolio.ts): `experiences`, `education`, `patents`, `publication`, `projects`, `music`, `stats`, `contactEmail`, `resumeUrl`, `socials`. Content-only changes go here — no component edits needed.

Caveat: these are plain untyped object literals. [`frontend/src/types/index.ts`](frontend/src/types/index.ts) defines interfaces that look like the contract but **nothing imports it** and several interfaces no longer match the data (e.g. `education.achievements` is `{icon, text}[]`, not `string[]`). Read `portfolio.ts` for the real shape; don't trust `types/index.ts`.

### Styling — three layers used together

1. **Tailwind v4 utility classes** for layout, spacing, responsive breakpoints (`grid grid-cols-1 lg:grid-cols-2 gap-6`, `py-24 sm:py-32`).
2. **Inline `style={{}}` with CSS custom properties** for all colors and shadows (`style={{ background: 'var(--bg)', color: 'var(--text-muted)' }}`). This is the dominant pattern for theming — every component mixes `className` and `style` on the same element. Follow it rather than converting to Tailwind color classes.
3. **Semantic component classes defined in [`frontend/src/index.css`](frontend/src/index.css)**: `.card`, `.card-spotlight`, `.section-title`, `.section-sub`, `.section-eyebrow*`, `.badge`/`.badge-red|blue|green`, `.tech-tag`, `.timeline-line`, `.timeline-dot`, `.btn-primary`, `.btn-outline`, `.form-input`, `.photo-ring`, `.now-playing`. Reuse these before writing new CSS.

All design tokens (`--bg`, `--bg-card`, `--text`, `--text-muted`, `--border`, `--accent`, `--shadow*`, `--radius`) are declared on `:root` and overridden under `.dark` in `index.css`.

### Theming

`ThemeContext` toggles the `dark` class on `<html>` and persists to `localStorage['theme']`; `useTheme()` returns `{ theme, toggle }`. `index.css` declares `@custom-variant dark (&:where(.dark, .dark *))`, which is what makes Tailwind's `dark:` variant follow the class instead of the OS preference. Dark mode also adds a grain overlay and ambient glow via `.dark body::before/::after`.

### Animation and horizontal overflow

Framer Motion drives entrance animations, almost always as `initial/whileInView/viewport={{ once: true }}`. Initial `x`/`y` transforms can push content past the viewport, so `overflow-x: hidden` is set on both `html` and `body` in `index.css` — keep it when editing global styles.

### Email

The contact form POSTs JSON to Web3Forms (`api.web3forms.com/submit`) — no backend, no SDK. The access key is hard-coded in [`Contact.tsx`](frontend/src/components/Contact.tsx) on purpose: it is a write-only submit token that ships in the public bundle regardless, and inlining it means a missing env var can't silently break the form the way the previous EmailJS setup could. Two things to preserve when editing: Web3Forms returns HTTP 200 with `{ success: false }` for rejected submissions, so the response body is checked and not just the status; and the hidden `botcheck` honeypot input is read via `FormData` off the form element, which is why `formRef` still exists.

### Conventions

- `@/` maps to `frontend/src/` (declared in both `tsconfig.app.json` and `vite.config.ts` — update both). Imports use `@/...`, not relative paths.
- Sections are default-exported function components; icons come from `lucide-react`, with hand-rolled `GithubIcon`/`LinkedinIcon` in `components/icons.tsx`.
- `cn()` in `lib/utils.ts` (clsx + tailwind-merge) exists but is barely used.
- `noUnusedLocals`/`noUnusedParameters` are on, so dead imports break `npm run build`.
- Backend CORS allows only `http://localhost:5173`, `https://romitx.online`, and `https://www.romitx.online`.

## Deployment

The site is hosted on **Vercel** at **https://romitx.online**, built from this repo by the Vercel GitHub App on every push to `main`. There is no deploy config in the repo — build settings (root directory `frontend`, `npm run build`, output `dist`) live in the Vercel project dashboard, so changing how the site builds means changing it there, not here. Deployments show up as `vercel[bot]` Production entries in the repo's GitHub deployments and as a `Vercel` commit status.

- Don't add `vercel.json` casually: the dashboard settings already work, and a config file would override them and can silently break the monorepo root-directory setting.
- Vite `base` stays the default `/` because the site is served from an apex domain.
- No SPA fallback is needed — the app has no router, only in-page anchor scrolling.
- Section paths (`/contact`, `/projects`, …) are real URLs via `rewrites` in [`frontend/vercel.json`](frontend/vercel.json), which map each to `/`; [`usePathScroll`](frontend/src/hooks/usePathScroll.ts) then scrolls to the matching section on mount. Adding a section means adding it in *both* places, plus `SECTION_IDS` in `App.tsx`.
- This repo briefly used a GitHub Pages workflow (removed). If you reintroduce one, note that `npm ci` fails on Linux here: the lockfile is generated on Windows, which prunes the Linux-only optional deps of `@tailwindcss/oxide` (`@emnapi/core`, `@emnapi/runtime`). Use `npm install`.
