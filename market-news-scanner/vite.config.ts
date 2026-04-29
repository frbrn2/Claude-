import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // --host exposes the dev server on your local network so you can
    // open http://<your-local-IP>:5173 on any phone on the same WiFi.
    host: true,
    port: 5173,
    proxy: {
      // CoinGecko direct call already works (no CORS issue), but keep as
      // fallback proxy in case the browser blocks it in some environments.
      '/api/coingecko': {
        target: 'https://api.coingecko.com/api/v3',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/coingecko/, ''),
      },
    },
  },
})
