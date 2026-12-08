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

The contact form sends via `@emailjs/browser` (`emailjs.sendForm`) with no backend involvement. Credentials come from `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID`, `VITE_EMAILJS_PUBLIC_KEY` in `frontend/.env` (gitignored). They fall back to `''`, so a missing `.env` makes submits fail silently with the error state — not a code bug.

### Conventions

- `@/` maps to `frontend/src/` (declared in both `tsconfig.app.json` and `vite.config.ts` — update both). Imports use `@/...`, not relative paths.
- Sections are default-exported function components; icons come from `lucide-react`, with hand-rolled `GithubIcon`/`LinkedinIcon` in `components/icons.tsx`.
- `cn()` in `lib/utils.ts` (clsx + tailwind-merge) exists but is barely used.
- `noUnusedLocals`/`noUnusedParameters` are on, so dead imports break `npm run build`.
- Backend CORS allows only `http://localhost:5173`, `https://romitx.online`, and `https://www.romitx.online`.

## Deployment

The site is hosted on **GitHub Pages** at **https://romitx.online** (apex) via [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml), which runs on every push to `main` and on manual dispatch. It builds `frontend/` and publishes `frontend/dist` as the Pages artifact.

- The custom domain is pinned by [`frontend/public/CNAME`](frontend/public/CNAME). Vite copies `public/` verbatim into `dist/`, so that file is what keeps the domain attached — **deleting it unsets the custom domain on the next deploy.**
- Vite `base` stays the default `/` because the site is served from an apex domain, not a `user.github.io/repo` subpath. Don't set `base` unless the domain goes away.
- CI installs with `npm install`, not `npm ci`: the lockfile is generated on Windows, which prunes the Linux-only optional deps of `@tailwindcss/oxide` (`@emnapi/core`, `@emnapi/runtime`), and `npm ci` then refuses to install on the Ubuntu runner. Regenerating the lockfile does not fix this — don't switch it back.
- **The deployed contact form does not send.** `VITE_*` values are inlined at build time and `frontend/.env` is gitignored, so with no EmailJS values in CI the form falls back to `''` and fails silently. Wiring it up means adding `VITE_EMAILJS_SERVICE_ID`, `VITE_EMAILJS_TEMPLATE_ID` and `VITE_EMAILJS_PUBLIC_KEY` as Actions secrets and passing them as `env` on the build step.
- No SPA fallback (`404.html`) is configured and none is needed — the app has no router, only in-page anchor scrolling.
- A legacy Vercel deployment of this repo exists at `portfolio-website-azure-psi-17.vercel.app`. It is not the canonical host; don't add deploy config for it.
