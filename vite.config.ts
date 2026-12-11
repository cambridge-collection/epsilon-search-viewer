import { readdirSync, rmSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { fileURLToPath, URL } from 'node:url'

import { defineConfig, type Plugin } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite copies public/ verbatim, so OS metadata files there end up in the build.
const OS_FILES = /^(\.DS_Store|\._.*|Thumbs\.db|ehthumbs\.db|desktop\.ini)$/i

function stripOsFiles(): Plugin {
  let outDir = ''
  return {
    name: 'strip-os-files',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      for (const file of readdirSync(outDir, { recursive: true, encoding: 'utf8' })) {
        if (OS_FILES.test(basename(file))) rmSync(join(outDir, file), { force: true })
      }
    }
  }
}

// A .env.[mode].local override pointing at a local API also applies to builds, so refuse to ship one.
function guardApiUrl(): Plugin {
  return {
    name: 'guard-api-url',
    apply: 'build',
    configResolved(config) {
      const url: string | undefined = config.env.VITE_API_URL
      if (!url) {
        throw new Error(`Refusing to build ${config.mode}: VITE_API_URL is not set (check .env.${config.mode})`)
      }
      if (/^https?:\/\/(localhost|127\.0\.0\.1)/i.test(url)) {
        throw new Error(`Refusing to build ${config.mode}: VITE_API_URL is a local dev URL: ${url}`)
      }
      if (!/^https:\/\//i.test(url)) {
        throw new Error(`Refusing to build ${config.mode}: VITE_API_URL must use https:// — got: ${url}`)
      }
      config.logger.info(`Building ${config.mode} against ${url}`)
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    stripOsFiles(),
    guardApiUrl(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  build: {
    rollupOptions: {
      input: {
        app: './search.html', // default
      },
      output: {
        //dir: 'assets/cdcp-searchResults',
        entryFileNames: 'assets/cdcp-searchResults/search-[hash].js',
        assetFileNames: 'assets/cdcp-searchResults/[name]-[hash][extname]',
      },
      //external: ['/config/settings.ts'],
    }
  }
})
