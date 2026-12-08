import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const VIRTUAL_ID = 'virtual:photos'
const RESOLVED_ID = '\0' + VIRTUAL_ID
const IMAGE_RE = /\.(jpe?g|png|webp|avif|gif)$/i

function listPublicPhotos() {
  const dir = path.resolve(__dirname, 'public/photos')
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && IMAGE_RE.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' }))
    .map((name) => `./photos/${name}`)
}

function photosDiscoveryPlugin() {
  return {
    name: 'photos-auto-discovery',
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID
    },
    load(id) {
      if (id === RESOLVED_ID) {
        return `export default ${JSON.stringify(listPublicPhotos())};`
      }
    },
    configureServer(server) {
      const dir = path.resolve(__dirname, 'public/photos')
      const reload = (file) => {
        if (!file.startsWith(dir)) return
        const mod = server.moduleGraph.getModuleById(RESOLVED_ID)
        if (mod) {
          server.moduleGraph.invalidateModule(mod)
          server.ws.send({ type: 'full-reload' })
        }
      }
      server.watcher.add(dir)
      server.watcher.on('add', reload)
      server.watcher.on('unlink', reload)
    },
  }
}

export default defineConfig({
  plugins: [react(), photosDiscoveryPlugin()],
  base: './',
})
