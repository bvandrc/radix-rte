/**
 * @fileoverview Whether the rich text editor's toolbar is showing: while the
 * field has focus, and always in full screen, so long as it has one.
 */

import { useEffect, useRef, useState } from 'react'
import { useAfterPress } from '@bvandrc/react-toolkit'
import { useEventListener } from 'usehooks-ts'

/** Radix marks its portaled menu with this, which is how focus lands there. */
const MENU_CONTENT_ATTR = 'data-radix-menu-content'

export type ToolbarVisibilityProps = {
  /** Reports whether the toolbar is showing: once on mount, and again each time that changes. */
  onToolbarVisibleChange?: (isVisible: boolean) => void
}

/**
 * Whether the toolbar is showing, and how its menus keep it open.
 *
 * It opens when focus enters `containerRef` and closes once focus moves to
 * another control -- straight away from the keyboard, and once the press has
 * finished from a pointer. Focus leaving for nowhere closes it too, as when
 * an on-screen keyboard is put away or a drag closes it, unless a press on
 * the toolbar took it there.
 */
export const useToolbarVisibility = ({
  containerRef,
  hasToolbar,
  isFullscreen,
  onToolbarVisibleChange,
}: {
  containerRef: React.RefObject<HTMLDivElement | null>
  /** Whether the field has a toolbar at all. Without one, it never shows. */
  hasToolbar: boolean
  isFullscreen: boolean
} & ToolbarVisibilityProps) => {
  const [isToolbarOpen, setIsToolbarOpen] = useState(false)
  const showToolbar = hasToolbar && (isToolbarOpen || isFullscreen)

  useEffect(() => {
    onToolbarVisibleChange?.(showToolbar)
  }, [showToolbar, onToolbarVisibleChange])

  // usehooks-ts types its element ref as React 18's `RefObject<T>`, which left
  // null implicit; React 19's `useRef(null)` spells it out, and its overloads
  // reject that.
  const listenerRef = containerRef as React.RefObject<HTMLDivElement>

  // Focus leaves as a press goes down, and closing the toolbar then would move
  // everything below it out from under the press's click -- a tap on the next
  // field down would miss. So that close waits for the press to finish; one
  // from the keyboard, with no press, happens straight away.
  const afterPress = useAfterPress()

  // Whether the press under way started on the toolbar, rather than in the
  // text or outside the field. Many toolbar buttons keep focus in the text,
  // so it's cleared as the press ends rather than when focus comes back.
  const isPressOnToolbarRef = useRef(false)

  useEventListener(
    'focusin',
    () => {
      afterPress.cancel()
      setIsToolbarOpen(true)
    },
    listenerRef
  )

  useEventListener('pointerdown', ({ target }) => {
    isPressOnToolbarRef.current =
      target instanceof Element &&
      !!containerRef.current?.contains(target) &&
      !target.closest('[contenteditable="true"]')
  })
  const endPress = () => {
    isPressOnToolbarRef.current = false
  }
  useEventListener('click', endPress)
  useEventListener('pointercancel', endPress)

  // Hide the toolbar once focus has moved to another control. Focus sitting on
  // the table menu means the user is still working in this field, so the
  // toolbar stays put rather than blinking.
  useEventListener(
    'focusout',
    ({ relatedTarget: next }) => {
      if (
        next instanceof Element &&
        (next.closest(`[${MENU_CONTENT_ATTR}]`) ||
          containerRef.current?.contains(next))
      ) {
        return
      }
      // Nowhere, as Safari leaves it mid-click on a toolbar button, which
      // doesn't take focus: the click's command hands it back to the text.
      if (!next && isPressOnToolbarRef.current) return
      afterPress.run(() => setIsToolbarOpen(false))
    },
    listenerRef
  )

  return { showToolbar, setIsToolbarOpen }
}
