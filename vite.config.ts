import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const PAGE_CACHE = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'
const LIVE_CACHE = 'public, max-age=0, s-maxage=30, stale-while-revalidate=300'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      routeRules: {
        '/': { headers: { 'cache-control': PAGE_CACHE } },
        '/blog': { headers: { 'cache-control': PAGE_CACHE } },
        '/blog/**': { headers: { 'cache-control': PAGE_CACHE } },
        '/notes': { headers: { 'cache-control': PAGE_CACHE } },
        '/work': { headers: { 'cache-control': PAGE_CACHE } },
        '/work/**': { headers: { 'cache-control': PAGE_CACHE } },
        '/fonts/**': { headers: { 'cache-control': 'public, max-age=31536000, immutable' } },
        '/previews/**': { headers: { 'cache-control': 'public, max-age=604800' } },
        '/certificates/**': { headers: { 'cache-control': 'public, max-age=604800' } },
        '/journey': { headers: { 'cache-control': LIVE_CACHE } },
        '/learn/**': { headers: { 'cache-control': LIVE_CACHE } },
        '/logintheblog/**': { headers: { 'cache-control': 'private, no-store' } },
        '/logintheblog': { headers: { 'cache-control': 'private, no-store' } },
        '/notes/**': { headers: { 'cache-control': PAGE_CACHE } },
      },
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
