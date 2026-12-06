import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const PAGE_CACHE = 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400'

const config = defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      // Let Vercel's CDN keep pages for 5 minutes and serve a stale copy while it refreshes,
      // so visitors and crawlers rarely wait on the server.
      routeRules: {
        '/': { headers: { 'cache-control': PAGE_CACHE } },
        '/blog': { headers: { 'cache-control': PAGE_CACHE } },
        '/blog/**': { headers: { 'cache-control': PAGE_CACHE } },
        '/notes': { headers: { 'cache-control': PAGE_CACHE } },
        '/notes/**': { headers: { 'cache-control': PAGE_CACHE } },
      },
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
})

export default config
