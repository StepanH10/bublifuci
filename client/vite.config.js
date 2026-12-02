import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    port: 5173,
    // V dev režimu přeposílá volání API na Express server.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
