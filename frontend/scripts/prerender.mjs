// Injects the server-rendered app into dist/index.html.
//
// Runs as the last step of `npm run build`, after the client build (dist/) and
// the SSR build of src/entry-server.tsx (dist-ssr/). Both builds hash asset
// files from their contents, so image URLs in the rendered HTML match the
// files the client build emitted.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssrDir = path.join(root, 'dist-ssr')
const indexFile = path.join(dist, 'index.html')

const { render } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href)
const html = render()

const template = fs.readFileSync(indexFile, 'utf8')
const slot = '<div id="root"></div>'
if (!template.includes(slot)) throw new Error(`prerender: ${slot} not found in dist/index.html`)
fs.writeFileSync(indexFile, template.replace(slot, `<div id="root">${html}</div>`))

// Every asset URL in the markup must exist in the client build, or the page
// would ship broken images.
const missing = [...html.matchAll(/\/assets\/[^"'\s,)]+/g)]
  .map((m) => m[0])
  .filter((url) => !fs.existsSync(path.join(dist, url)))
if (missing.length) throw new Error(`prerender: missing assets in dist: ${[...new Set(missing)].join(', ')}`)

fs.rmSync(ssrDir, { recursive: true, force: true })
console.log(`prerender: wrote ${(html.length / 1024).toFixed(1)} KB of markup into dist/index.html`)
