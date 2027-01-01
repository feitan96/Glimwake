import { defineConfig } from 'vite';

// "/gallery" (no trailing slash) opens the sprite gallery page. Only the dev server has it: it would spoil every Glim.
const galleryRoute = {
  name: 'gallery-route',
  configureServer(server: any) {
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
  },
});
