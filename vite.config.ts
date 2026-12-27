import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [inspectAttr(), react()],
  server: {
    port: 3000,
    watch: {
      // Verification output and companion backends are not React source files.
      // Ignoring them prevents evidence screenshots/logs from reloading a form mid-test.
      ignored: ['**/backend/**', '**/vue-client/**', '**/docs/**', '**/scripts/**', '**/verify-*/**', '**/*.log'],
    },
    proxy: {
      '/api': {
        target: process.env.API_PROXY_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
