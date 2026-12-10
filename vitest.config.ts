import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { playwright } from '@vitest/browser-playwright'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  // Tailwind, for the cases that load the `dev-shared/` stylesheet to check
  // what the editor looks like inside a host's own parts.
  plugins: [react(), tailwindcss()],
  resolve: {
    // Resolves the `@/*` alias from `tsconfig.json`, so it's declared only there.
    tsconfigPaths: true,
    alias: {
      // The `dev-shared/` stylesheet imports the editor's by its package name,
      // which would otherwise resolve to `dist/`, unbuilt when tests run.
      '@bvandrc/radix-rich-text-editor/styles.css': fileURLToPath(
        new URL('./src/styles.css', import.meta.url)
      ),
    },
  },
  // The `dev-shared/` parts, which the tests render with, import it. Found only
  // mid-run, it makes Vite reload the page, which fails every test file.
  optimizeDeps: { include: ['class-variance-authority'] },
  test: {
    // A spy declared once for a `describe` starts each case empty, so a
    // `toHaveBeenCalledWith` cannot pass on a call from the case before it.
    clearMocks: true,
    // A `vi.spyOn` a case leaves in place would otherwise reach every case
    // after it in its file, the same as a stubbed global below.
    restoreMocks: true,
    // A stubbed global or env var a case forgets to undo would otherwise reach
    // every case after it in its file, which shares one page.
    unstubGlobals: true,
    unstubEnvs: true,
    // A real browser rather than a DOM emulation: an editor is selections and
    // typing, which happy-dom and jsdom only approximate. ProseMirror 1.43
    // reads selections on `selectionchange`, which happy-dom fires
    // synchronously, so the table and full-screen cases failed there.
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
    globals: true,
    include: ['src/**/__tests__/**/*.test.ts?(x)'],
    setupFiles: ['./vitest.setup.ts'],
  },
})
