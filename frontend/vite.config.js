import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
      '/uploads': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
      },
      // روابط QR القديمة التي تشير إلى Flask مباشرة
      '^/menu/[^/]+$': {
        target: 'http://127.0.0.1:5000',
        changeOrigin: true,
        bypass: (req) => {
          const accept = req.headers.accept || '';
          if (accept.includes('text/html')) {
            return req.url;
          }
        },
      },
    },
  },
  preview: {
    host: true,
    port: 5173,
  },
})
