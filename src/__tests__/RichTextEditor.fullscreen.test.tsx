import {
  mockMobile,
  mockVisualViewport,
} from '@bvandrc/react-toolkit/test-support'
import { screen, waitFor } from '@testing-library/react'
import { page } from 'vitest/browser'

// The `dev-shared/` host stylesheet, compiled, so the host's dialog classes and the
// editor's own take effect, as they do in an app.
import '@dev-shared/styles.css'

import { SELECTORS } from '@/test-support/selectors'
import { renderEditor } from './__helpers__'

const { FULLSCREEN_DIALOG } = SELECTORS

describe('RichTextEditor', () => {
  // Full viewport-pinning behavior itself is covered by `useVisualViewportPin`'s own tests.

  it('pins the portalled fullscreen dialog to the visual viewport on mobile', async () => {
    mockMobile(true)
    mockVisualViewport({ offsetTop: 48, height: 800 })

    renderEditor({
      label: 'Description',
      isFullscreen: true,
      onFullscreenChange: vi.fn(),
    })

    const dialog = await screen.findByTestId(FULLSCREEN_DIALOG)
    // The pin's own inline style, since the computed `transform` reads back as a
    // matrix rather than as the `translateY` that set it.
    await waitFor(() =>
      expect(dialog.style).toMatchObject({
        transform: 'translateY(48px)',
        height: '800px',
      })
    )
  })

  it('leaves the fullscreen dialog unpinned on desktop', async () => {
    mockMobile(false)
    mockVisualViewport({ offsetTop: 48, height: 800 })

    renderEditor({
      label: 'Description',
      isFullscreen: true,
      onFullscreenChange: vi.fn(),
    })

    const dialog = await screen.findByTestId(FULLSCREEN_DIALOG)
    expect(dialog.style).toMatchObject({ transform: '', height: '' })
  })

  it("fills the window from `sm` up despite a host dialog's own max width", async () => {
    // Each window width, and how wide the dialog should be at it.
    const CASES = [
      // Between `sm` and `md`: edge to edge, past shadcn's `sm:max-w-lg`.
      { windowWidth: 700, dialogWidth: 700 },
      // `md` and up: inset by `md:inset-x-32`, 8rem a side.
      { windowWidth: 1024, dialogWidth: 1024 - 2 * 128 },
    ]
    onTestFinished(() => page.viewport(innerWidth, innerHeight))
    renderEditor({ isFullscreen: true, onFullscreenChange: vi.fn() })
    const dialog = await screen.findByTestId(FULLSCREEN_DIALOG)

    for (const { windowWidth, dialogWidth } of CASES) {
      await page.viewport(windowWidth, 768)

      expect(dialog.getBoundingClientRect().width, `at ${windowWidth}px`).toBe(
        dialogWidth
      )
    }
  })
})
