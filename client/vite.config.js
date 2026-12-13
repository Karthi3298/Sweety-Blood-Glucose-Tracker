import { defineConfig } from 'vite'
import dotenv from 'dotenv'
import react from '@vitejs/plugin-react'

export default defineConfig(() => {
  dotenv.config({ quiet: true })
  const { PORT = '3000', APP_ORIGIN = 'http://localhost:5173' } = process.env
  return {
    plugins: [react()],
    server: {
      port: Number(new URL(APP_ORIGIN).port) || 5173,
      fs: { allow: ['.', '../shared', '../node_modules'] },
      proxy: { '/api': 'http://127.0.0.1:' + PORT },
    },
  }
})
