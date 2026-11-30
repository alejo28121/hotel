import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { cwd } from 'node:process'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: { '/api': { target: env.BACKEND_PROXY_TARGET || 'http://localhost:8080', changeOrigin: true } },
    },
  }
})
