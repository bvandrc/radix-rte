/**
 * @fileoverview Where focus goes when a toolbar menu closes: back to the
 * editor, unless the user dismissed it by moving on to something else.
 */

import { useRef } from 'react'
import type { Editor } from '@tiptap/react'
import type { DropdownMenu } from 'radix-ui'

type ContentProps = React.ComponentProps<typeof DropdownMenu.Content>

/**
 * Handlers for a toolbar menu's content that put focus back in the editor as
 * it closes, so the toolbar stays open, and report whether it should.
 *
 * Dismissing it by pressing something outside the editor (another field, say)
 * means the user has moved on, so focus is left there and the toolbar closes.
 */
export const useMenuReturnsToEditor = ({
  editor,
  containerRef,
  onToolbarOpenChange,
}: {
  editor: Editor
  /** The editor's outer element: a press inside it doesn't count as moving on. */
  containerRef: React.RefObject<HTMLDivElement | null>
  onToolbarOpenChange: (isOpen: boolean) => void
}) => {
  const wasDismissedFromElsewhere = useRef(false)

  const onInteractOutside: NonNullable<ContentProps['onInteractOutside']> = (
    e
  ) => {
    const { target } = e.detail.originalEvent
    wasDismissedFromElsewhere.current = !(
      target instanceof Node && containerRef.current?.contains(target)
    )
  }

  const onCloseAutoFocus: NonNullable<ContentProps['onCloseAutoFocus']> = (
    e
  ) => {
    e.preventDefault()
    const keepEditing = !wasDismissedFromElsewhere.current
    // Into the editor rather than onto the trigger, so the toolbar stays open:
    // on touch devices a command's own `focus()` doesn't survive the menu
    // closing. Closing can also be the editor unmounting with the menu open.
    if (keepEditing && !editor.isDestroyed) editor.commands.focus()
    onToolbarOpenChange(keepEditing)
    wasDismissedFromElsewhere.current = false
  }

  return { onInteractOutside, onCloseAutoFocus }
}
