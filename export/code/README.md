# RomitX portfolio — source code

Two editable versions of the same site (all sections, both themes, starfield/nebula, morning sky, rocket launch, vapour, tap rings, terminal, ⌘K, contact form).

## react-vite/ — recommended
React 18 + Vite project.

```bash
cd react-vite
npm install
npm run dev      # local dev server
npm run build    # production build → dist/
```

- `src/App.jsx` — the whole page: markup in `render()`, data and behaviour in the class (content arrays live in `renderVals()`).
- `src/styles.css` — theme colours (`:root` = dark, `[data-theme=light]` = light), keyframes and hover states.
- `public/assets/romit.png` — headshot. Replace with a high-res photo.
- `public/image-slot.js` — drag-and-drop image placeholders for projects/writing/music. Replace each `<image-slot>` with a normal `<img>` once you have real images.

Next.js: copy `App.jsx` into a component, add `'use client';` at the top, import `styles.css` in your root layout, and add the Google Fonts link + `image-slot.js` script to the layout.

## html-js/ — no build step
Plain HTML + JS. React and Babel load from a CDN and the code is inside `index.html`. Open it directly in a browser or upload the folder to any static host. Fine for quick edits; use the Vite version for production (it loads faster).

## Editing
- Accent / background colours: CSS variables at the top of `styles.css`.
- Light-mode accent: `lightAccent` default (`'Ember'`) in `applyPalette()`.
- Hero layout: `heroVariant` default (`'1b'`) in `renderVals()` — change to `'1a'` for the launch-pad hero.
- Contact form opens the visitor's email app (mailto). Connect Formspree/EmailJS in `onSend` to send directly.
