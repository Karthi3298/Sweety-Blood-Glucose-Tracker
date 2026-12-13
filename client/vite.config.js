import { defineConfig } from 'vite'
import dotenv from 'dotenv'
import react from '@vitejs/plugin-react'

export default defineConfig(() => {
  dotenv.config({ quiet: true })
  const { PORT, APP_ORIGIN } = process.env
  return {
    plugins: [react()],
    server: {
      port: Number(new URL(APP_ORIGIN).port) || 5173,
      proxy: { '/api': 'http://127.0.0.1:' + PORT },
    },
  }
})
