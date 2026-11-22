import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'path'

// Stempel build: tampil kecil di footer dashboard supaya bisa dipastikan
// apakah browser user sudah memuat bundel terbaru atau masih yang lama.
const BUILD_ID = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'

export default defineConfig({
  define: {
    __BUILD_ID__: JSON.stringify(BUILD_ID),
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },

  plugins: [
    react(),
    tailwindcss(),
  ],

  build: {
    rollupOptions: {
      output: {
        // Pecah library besar yang jarang berubah ke chunk terpisah, agar
        // cache browser tetap valid antar-deploy (hanya kode aplikasi yang berubah).
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (/node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//.test(id)) return 'vendor-react'
          if (/node_modules\/(@tanstack|axios|zustand)\//.test(id)) return 'vendor-data'
          if (/node_modules\/(radix-ui|@radix-ui|lucide-react|sonner)\//.test(id)) return 'vendor-ui'
        },
      },
    },
  },
})