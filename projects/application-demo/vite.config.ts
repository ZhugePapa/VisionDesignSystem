import { fileURLToPath, URL } from 'node:url'

import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const designSystemSource = fileURLToPath(new URL('../design-system/src', import.meta.url))
const designSystemStyle = fileURLToPath(new URL('../design-system/src/styles/style.css', import.meta.url))
const designSystemTokens = fileURLToPath(new URL('../design-system/src/styles/tokens.css', import.meta.url))

export default defineConfig({
  base: process.env.GITHUB_PAGES_BASE ?? '/demo/',
  appType: 'mpa',
  plugins: [vue()],
  resolve: {
    alias: [
      { find: 'vision-design-system/style.css', replacement: designSystemStyle },
      { find: 'vision-design-system/tokens.css', replacement: designSystemTokens },
      { find: 'vision-design-system', replacement: designSystemSource },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  server: {
    open: '/demo/',
  },
  build: {
    outDir: 'dist/application-demo',
    emptyOutDir: true,
    rollupOptions: {
      input: fileURLToPath(new URL('./index.html', import.meta.url)),
    },
  },
})
