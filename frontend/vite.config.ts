import react from '@vitejs/plugin-react'
import { configDefaults, defineConfig } from 'vitest/config'

const apiTarget = process.env.VITE_API_PROXY_TARGET ?? 'http://localhost:8000'

export default defineConfig(({ mode }) => ({
  plugins: [react()],
  define:
    mode === 'mock' && process.env.VITE_USE_MSW === undefined
      ? { 'import.meta.env.VITE_USE_MSW': JSON.stringify('true') }
      : undefined,
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: apiTarget,
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    exclude: [...configDefaults.exclude, 'e2e/**'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/api/schema.d.ts', 'src/mocks/**', 'src/test/**', 'src/main.tsx'],
    },
  },
}))
