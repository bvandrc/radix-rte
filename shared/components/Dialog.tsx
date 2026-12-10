import { forwardRef } from 'react'
import { Dialog as DialogPrimitive } from 'radix-ui'

import { cn } from '../lib/cn'

/** A plain dialog, with the parts the editor uses. */
export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close
export const DialogTitle = DialogPrimitive.Title

/** Centered, and capped in width from `sm` up, as shadcn's is, so the editor is tried against a real host's dialog. */
export const DIALOG_CONTENT_CLASSES =
  'fixed top-1/2 left-1/2 z-50 w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 rounded-lg border bg-background p-6 sm:max-w-lg'

/** Dims the page behind a dialog. */
export const DIALOG_OVERLAY_CLASSES = 'fixed inset-0 z-50 bg-black/50'

export const DialogContent = forwardRef<
  HTMLDivElement,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
    overlayClassName?: string
  }
>(({ className, overlayClassName, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
      className={cn(DIALOG_OVERLAY_CLASSES, overlayClassName)}
    />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(DIALOG_CONTENT_CLASSES, className)}
      {...props}
    />
  </DialogPrimitive.Portal>
))
