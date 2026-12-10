import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // Points the package's name at `src/`, as `paths` in `tsconfig.json` does,
    // so the playground imports the editor the way a host does and shows each
    // change as it's saved. The same holds for `src/`'s own `@/*` imports.
    tsconfigPaths: true,
    alias: {
      // `paths` only covers scripts, so the stylesheet needs its own alias.
      '@bvandrc/radix-rich-text-editor/styles.css': fileURLToPath(
        new URL('../src/styles.css', import.meta.url)
      ),
    },
  },
})
