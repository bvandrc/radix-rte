/**
 * @fileoverview Asking the user to confirm something, through the host's own
 * dialog where it renders one, or the browser's `confirm` where it doesn't.
 */

import { useCallback, useRef, useState } from 'react'

/** What the editor asks the user to confirm. */
export type RteConfirmRequest = {
  /** The question, like "Delete items when checked?". */
  title: string
  /** What confirming does, beyond what the title says. */
  description: string
  /** The confirm button's text, like "Delete". */
  confirmLabel: string
}

/** What `renderConfirmDialog` gets to render the host's dialog with. */
export type RteConfirmDialogProps = RteConfirmRequest & {
  /** Whether the dialog is showing. It's rendered closed too, so it can animate out. */
  open: boolean
  /** Closing it any way but `onConfirm` (cancel, Escape, outside press) cancels. */
  onOpenChange: (open: boolean) => void
  /** Confirms and closes it. */
  onConfirm: () => void
}

export type ConfirmDialogProps = {
  /**
   * Renders the host's own dialog for whatever the editor asks the user to
   * confirm, like deleting a checklist's checked items.
   *
   * Without it, the editor asks with the browser's `confirm`, which a
   * sandboxed iframe needs `allow-modals` for: without that it returns false
   * without asking, so the action never goes through.
   *
   * @example
   * renderConfirmDialog={({ open, onOpenChange, title, description, confirmLabel, onConfirm }) => (
   *   <AlertDialog open={open} onOpenChange={onOpenChange}>
   *     <AlertDialogContent>
   *       <AlertDialogTitle>{title}</AlertDialogTitle>
   *       <AlertDialogDescription>{description}</AlertDialogDescription>
   *       <AlertDialogCancel>Cancel</AlertDialogCancel>
   *       <AlertDialogAction onClick={onConfirm}>{confirmLabel}</AlertDialogAction>
   *     </AlertDialogContent>
   *   </AlertDialog>
   * )}
   */
  renderConfirmDialog?: (props: RteConfirmDialogProps) => React.ReactNode
}

/** Asks the user to confirm `request`, resolving with whether they did. */
export type RteAskConfirm = (request: RteConfirmRequest) => Promise<boolean>

/** An `askConfirm` that asks through `renderConfirmDialog`, and the dialog to render for it. */
export const useConfirmDialog = (
  renderConfirmDialog: ConfirmDialogProps['renderConfirmDialog']
) => {
  const [request, setRequest] = useState<RteConfirmRequest | null>(null)
  const [open, setOpen] = useState(false)
  const resolveRef = useRef<((confirmed: boolean) => void) | null>(null)

  const askConfirm: RteAskConfirm = useCallback(
    (nextRequest) => {
      if (!renderConfirmDialog) {
        return Promise.resolve(
          window.confirm(`${nextRequest.title}\n\n${nextRequest.description}`)
        )
      }
      // A request still open is answered no, rather than left hanging.
      resolveRef.current?.(false)
      setRequest(nextRequest)
      setOpen(true)
      return new Promise((resolve) => {
        resolveRef.current = resolve
      })
    },
    [renderConfirmDialog]
  )

  const settle = (confirmed: boolean) => {
    resolveRef.current?.(confirmed)
    resolveRef.current = null
    setOpen(false)
  }

  // `request` stays set once closed, so the dialog keeps its text while it
  // animates out.
  const dialog =
    renderConfirmDialog && request
      ? renderConfirmDialog({
          ...request,
          open,
          onOpenChange: (isOpen) => {
            if (!isOpen && resolveRef.current) settle(false)
          },
          onConfirm: () => settle(true),
        })
      : null

  return { askConfirm, dialog }
}
