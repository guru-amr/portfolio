import { defineConfig, loadEnv } from 'vite'
import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { projects } from './src/data/projects'

export default defineConfig(({ mode }) => {
  const origin = loadEnv(mode, '.', 'VITE_').VITE_SITE_URL?.replace(/\/$/, '')

  return {
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url))
      }
    },
    define: {
      'import.meta.env.VITE_RESUME_AVAILABLE': JSON.stringify(String(existsSync('public/resume.pdf')))
    },
    plugins: [
      react(),
      tailwind(),
      {
        name: 'portfolio-metadata',
        transformIndexHtml(html) {
          return html.replace('__SOCIAL_IMAGE__', (origin ?? '') + '/images/gururajasekar.jpg')
        },
        generateBundle() {
          const urls = ['/', ...projects.map(project => '/projects/' + project.slug)]
          this.emitFile({
            type: 'asset',
            fileName: 'robots.txt',
            source: origin
              ? 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n'
              : 'User-agent: *\nAllow: /\n'
          })
          this.emitFile({
            type: 'asset',
            fileName: 'sitemap.xml',
            source:
              '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
              (origin
                ? urls.map(path => '<url><loc>' + origin + path + '</loc></url>').join('')
                : '') +
              '</urlset>'
          })
        }
      }
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: (id) => {
            if (id.includes('node_modules/three')) return 'vendor-three'
            if (id.includes('node_modules/gsap')) return 'vendor-gsap'
            if (id.includes('node_modules/matter-js')) return 'vendor-matter'
          }
        }
      }
    }
  }
})
