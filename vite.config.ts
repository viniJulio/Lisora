import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  // evita que o Vite examine as versões antigas guardadas na pasta
  optimizeDeps: { entries: ['index.html'] },
  server: { host: '127.0.0.1' },
});
