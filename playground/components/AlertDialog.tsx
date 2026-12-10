import { AlertDialog as AlertDialogPrimitive } from 'radix-ui'

import { cn } from '../lib/cn'
import { Button } from './Button'

/** shadcn's alert dialog, for the editor's `renderConfirmDialog`. */
export const AlertDialog = AlertDialogPrimitive.Root

export const AlertDialogContent = ({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content>) => (
  <AlertDialogPrimitive.Portal>
    <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
    <AlertDialogPrimitive.Content
      className={cn(
        'fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-lg border bg-background p-6 shadow-lg sm:max-w-lg',
        className
      )}
      {...props}
    />
  </AlertDialogPrimitive.Portal>
)

export const AlertDialogTitle = ({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title>) => (
  <AlertDialogPrimitive.Title
    className={cn('font-semibold text-lg', className)}
    {...props}
  />
)

export const AlertDialogDescription = ({
  className,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description>) => (
  <AlertDialogPrimitive.Description
    className={cn('text-muted-foreground text-sm', className)}
    {...props}
  />
)

export const AlertDialogFooter = ({
  className,
  ...props
}: React.ComponentProps<'div'>) => (
  <div
    className={cn(
      'flex flex-col-reverse gap-2 sm:flex-row sm:justify-end',
      className
    )}
    {...props}
  />
)

export const AlertDialogCancel = (
  props: React.ComponentProps<typeof AlertDialogPrimitive.Cancel>
) => (
  <AlertDialogPrimitive.Cancel asChild>
    <Button variant="outline" {...props} />
  </AlertDialogPrimitive.Cancel>
)

export const AlertDialogAction = (
  props: React.ComponentProps<typeof AlertDialogPrimitive.Action>
) => (
  <AlertDialogPrimitive.Action asChild>
    <Button variant="destructive" {...props} />
  </AlertDialogPrimitive.Action>
)
