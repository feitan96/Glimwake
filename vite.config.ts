import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// "/gallery" (no trailing slash) should open the sprite gallery page.
const galleryRoute = {
  name: 'gallery-route',
  configureServer(server: any) {
    server.middlewares.use((req: any, _res: any, next: any) => {
      if (req.url === '/gallery') req.url = '/gallery/index.html';
      next();
    });
  },
  configurePreviewServer(server: any) {
    server.middlewares.use((req: any, _res: any, next: any) => {
      if (req.url === '/gallery') req.url = '/gallery/index.html';
      next();
    });
  },
};

export default defineConfig({
  base: './',
  plugins: [galleryRoute],
  server: { port: 5173, open: false },
  build: {
    chunkSizeWarningLimit: 2000,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        gallery: resolve(__dirname, 'gallery/index.html'),
      },
    },
  },
});
