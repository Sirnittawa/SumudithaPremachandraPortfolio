import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' keeps every path relative, so the site works at
// https://sirnittawa.github.io/SumudithaPremachandraPortfolio/ and on any other host.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { chunkSizeWarningLimit: 2000 },
})
