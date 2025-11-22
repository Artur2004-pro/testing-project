import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // Настройка для переменных окружения
  envPrefix: 'VITE_',
  
  // Настройка сервера для development
  server: {
    port: 5173,
    strictPort: false,
  },
  
  // Настройка для build
  build: {
    outDir: 'dist',
    sourcemap: false, // Отключаем sourcemaps для production
    chunkSizeWarningLimit: 1000,
  }
})
