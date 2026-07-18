// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://maha-brahmanda.vercel.app',
  // Vercel (decision 2026-07-10): the site stays fully prerendered; only the
  // God Chat endpoint (src/pages/api/gita-chat.ts, prerender=false) runs as
  // a serverless function.
  adapter: vercel(),
  redirects: {
    // the pantheon web became the Devata Mandala (M1 redesign)
    '/religion/web': '/religion/mandala',
  },
  vite: {
    server: {
      // file-system events are unreliable on this machine (edits were not
      // picked up, serving stale modules); polling makes hot reload dependable
      watch: { usePolling: true, interval: 400 },
    },
    // Related quirk: after adding/updating dependencies, Vite's optimizer
    // cache can go stale ("504 Outdated Optimize Dep" on three/addons imports,
    // which silently kills whole page scripts — dead constellation/river).
    // Fix: rm -rf node_modules/.vite and restart the dev server.
  },
});
