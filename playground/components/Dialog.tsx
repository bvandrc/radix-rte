import { Dialog as DialogPrimitive } from 'radix-ui'

import { cn } from '../lib/cn'

/** shadcn's dialog, with the parts the editor uses. */
export const Dialog = DialogPrimitive.Root
export const DialogClose = DialogPrimitive.Close

export type DialogContentProps = React.ComponentProps<
  typeof DialogPrimitive.Content
> & {
  overlayClassName?: string
}

/** Centered over a dimmed overlay, with no close button of its own. */
export const DialogContent = ({
  className,
  overlayClassName,
  ...props
}: DialogContentProps) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay
      className={cn('fixed inset-0 z-50 bg-black/50', overlayClassName)}
    />
    <DialogPrimitive.Content
      className={cn(
        'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg sm:max-w-lg',
        className
      )}
      {...props}
    />
  </DialogPrimitive.Portal>
)

export const DialogTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) => (
  <DialogPrimitive.Title
    className={cn('font-semibold text-lg leading-none', className)}
    {...props}
  />
)
