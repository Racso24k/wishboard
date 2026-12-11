import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Dos páginas en un mismo build:
//   /        landing (index.html)  presenta el servicio
//   /app/    la app (app/index.html) con HashRouter (#/deseos, #/cosas...)
//   /privacidad/  política de privacidad (privacidad/index.html)
// base relativa: el mismo build funciona en localhost y en GitHub Pages.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        landing: resolve(import.meta.dirname, 'index.html'),
        app: resolve(import.meta.dirname, 'app/index.html'),
        privacy: resolve(import.meta.dirname, 'privacidad/index.html'),
      },
    },
  },
})
