import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relativa: el mismo build funciona en localhost y en GitHub Pages
// (https://racso24k.github.io/wishboard/) gracias al HashRouter.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
