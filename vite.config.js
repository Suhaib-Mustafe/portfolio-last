import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), {
    name: 'studio-early-assets',
    apply: 'build',
    transformIndexHtml(html, { bundle }) {
      const files = Object.values(bundle).filter(file =>
        file.type === 'chunk' && ['StudioCanvas', 'three-vendor'].includes(file.name)
      ).map(file => '/' + file.fileName)
      return [{ tag: 'script', injectTo: 'head', children: `
        try {
          const level = localStorage.getItem('suhaib-graphics-quality')
          const skip = level ? level === 'STATIC' : localStorage.getItem('suhaib-3d') === 'off' || matchMedia('(prefers-reduced-motion: reduce)').matches
          if (!skip) {
            for (const href of ${JSON.stringify(files)}) {
              const link = document.createElement('link')
              link.rel = 'modulepreload'
              link.href = href
              document.head.append(link)
            }
            for (const name of ['Diffuse', 'nor_gl', 'arm']) {
              const link = document.createElement('link')
              link.rel = 'preload'
              link.as = 'image'
              link.crossOrigin = 'anonymous'
              link.fetchPriority = 'low'
              link.href = '/textures/wood/' + name + '.webp'
              document.head.append(link)
            }
          }
        } catch { /* Storage can be unavailable in private browsing. */ }
      ` }]
    }
  }],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('/node_modules/react/') ||
            id.includes('/node_modules/react-dom/') ||
            id.includes('/node_modules/scheduler/')
          ) return 'react-vendor'
          if (id.includes('/node_modules/three/')) return 'three-vendor'
        },
      },
    },
  },
})
