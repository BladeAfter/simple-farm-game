import { defineConfig } from 'vite'
export default defineConfig({
  base: './',
  build: {
    assetsInlineLimit: 200000,
    rollupOptions: { output: { inlineDynamicImports: true } },
    target: 'es2022',
    chunkSizeWarningLimit: 5000,
  },
})
