import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { escapeRegExp } from 'es-toolkit'
import { defineConfig } from 'vite'

const PACKAGE_NAME = '@bvandrc/radix-rich-text-editor'

/** Where the package's imports the playground uses point, from source or from the build. */
const ENTRY_POINTS = {
  source: { '': 'src/index.ts', '/styles.css': 'src/styles.css' },
  dist: { '': 'dist/index.mjs', '/styles.css': 'dist/styles.css' },
}

// The playground imports the editor by its package name, the way a host does.
// `pnpm run dev` points that at `src/`, for changes to show as they're saved;
// `pnpm run dev:dist` points it at the build, to see what a host gets.
export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss()],
  resolve: {
    // `src/` imports itself through the `@/*` alias in `tsconfig.json`.
    tsconfigPaths: true,
    alias: Object.entries(
      mode === 'dist' ? ENTRY_POINTS.dist : ENTRY_POINTS.source
    ).map(([subpath, path]) => ({
      find: new RegExp(`^${escapeRegExp(PACKAGE_NAME + subpath)}$`),
      replacement: fileURLToPath(new URL(`../${path}`, import.meta.url)),
    })),
  },
}))
