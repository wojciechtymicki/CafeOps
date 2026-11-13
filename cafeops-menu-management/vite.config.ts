import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig, searchForWorkspaceRoot } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // The font is shared with the Flutter package in ../design-tokens.
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        fileURLToPath(new URL('../design-tokens', import.meta.url)),
      ],
    },
  },
})
