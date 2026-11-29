import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // GitHub Actions builds are deployed under /Foodbook/ on GitHub Pages.
  // Vercel serves the app from the domain root, so its base must stay '/'.
  base: process.env.GITHUB_ACTIONS === 'true' && process.env.VERCEL !== '1' ? '/Foodbook/' : '/',
})
