import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode }) => {
  const { PORT, APP_ORIGIN } = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      port: Number(new URL(APP_ORIGIN).port) || 5173,
      proxy: { '/api': 'http://127.0.0.1:' + PORT },
    },
  }
})
