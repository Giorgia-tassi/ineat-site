import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

// Solo in sviluppo: riceve l'MP4 esportato dall'animazione 3D e lo salva in public/video/
const salvaVideo = () => ({
  name: 'ineat-salva-video',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/__salva-video', (req, res) => {
      if (req.method !== 'POST') {
        res.statusCode = 405;
        return res.end();
      }
      const nome = new URL(req.url, 'http://x').searchParams.get('nome') || 'video.mp4';
      const file = nome.replace(/[^\w.-]/g, '_').replace(/\.mp4$/i, '') + '.mp4';
      const parti = [];
      req.on('data', (c) => parti.push(c));
      req.on('end', () => {
        const dir = path.resolve('public/video');
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(path.join(dir, file), Buffer.concat(parti));
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify({ ok: true, path: `/video/${file}` }));
      });
    });
  },
});

export default defineConfig({
  // percorsi relativi: il sito funziona anche dentro una sottocartella (es. GitHub Pages: utente.github.io/ineat-site/)
  base: './',
  plugins: [react(), tailwindcss(), salvaVideo()],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve('index.html'),
        vassoio3d: path.resolve('vassoio-3d.html'),
      },
    },
  },
});
