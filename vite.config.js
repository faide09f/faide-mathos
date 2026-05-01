import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Try this explicit version
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    // This forces Vite to re-scan if it's stuck
    force: true
  }
})