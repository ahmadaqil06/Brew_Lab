import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' so the build works from any sub-path (static hosting, GitHub Pages, file preview)
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
