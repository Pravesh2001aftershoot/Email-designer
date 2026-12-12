import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

export default defineConfig(({ command }) => ({
  plugins: [
    // LocatorJS (data-id mode): tag JSX with source locations in dev only.
    // Must run before react() so it sees the original JSX.
    command === 'serve' &&
      babel({
        include: /\.[jt]sx$/,
        plugins: [['@locator/babel-jsx/dist', { env: 'development' }]],
      }),
    react(),
  ],
}))
