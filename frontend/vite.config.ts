import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Lit le .env de la racine du repo. Seules les variables VITE_* sont exposées au navigateur.
  envDir: '..',
  // La photo est facultative : sans elle, le site affiche les initiales (voir ProfilePhoto).
  define: {
    __HAS_PHOTO__: existsSync(fileURLToPath(new URL('./public/photo.webp', import.meta.url))),
  },
  server: { port: 5173, strictPort: true },
  test: {
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    env: { VITE_API_URL: 'http://api.test' },
    unstubGlobals: true,
    restoreMocks: true,
  },
})
