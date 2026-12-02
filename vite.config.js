import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base './' keeps asset paths relative so it works on GitHub Pages
// (user.github.io or user.github.io/repo) without extra config.
export default defineConfig({
  base: './',
  plugins: [react()],
})
