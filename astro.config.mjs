// @ts-check
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://brahmanda.example.com',
  vite: {
    server: {
      // file-system events are unreliable on this machine (edits were not
      // picked up, serving stale modules); polling makes hot reload dependable
      watch: { usePolling: true, interval: 400 },
    },
  },
});
