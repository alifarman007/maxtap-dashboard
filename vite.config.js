import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// The dashboard talks to a same-origin REST API under /api.
// In dev we proxy that to the live backend so the app behaves identically.
// Override with VITE_API_TARGET in .env.local.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const target = env.VITE_API_TARGET || 'https://dailylaravel.com'

  const proxy = {
    '/api': {
      target,
      changeOrigin: true,
      secure: true,
    },
  }

  return {
    plugins: [react()],
    server: { port: 5173, proxy },
    preview: { port: 4173, proxy },
    build: {
      outDir: 'dist',
      sourcemap: false,
    },
  }
})
