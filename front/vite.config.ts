// vite.config.ts
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  // /api 로 시작하는 요청은 스프링 서버로 보낸다
  server: {
    proxy: {
      '/api': 'http://localhost:8080',
    },
  },
})
