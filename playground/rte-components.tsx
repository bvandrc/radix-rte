import type {
  RteBaseComponents,
  RteConfirmDialogProps,
  RteFullscreenComponents,
} from '@bvandrc/radix-rich-text-editor'

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from './components/AlertDialog'
import { Button } from './components/Button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
} from './components/Dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './components/DropdownMenu'
import { cn } from './lib/cn'

/** The playground's parts for the editor, wired up as a shadcn host's would be. */
export const RTE_COMPONENTS = {
  // shadcn has no field; this frame matches its input.
  Field: ({ className, ...props }: React.ComponentProps<'div'>) => (
    <div
      className={cn(
        'rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:bg-input/30',
        className
      )}
      {...props}
    />
  ),
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  // shadcn's item takes neither a `label` nor an `icon`, so they become its
  // children here.
  DropdownMenuItem: ({ label, icon: IconComponent, ...props }) => (
    <DropdownMenuItem {...props}>
      {IconComponent && <IconComponent />}
      {label}
    </DropdownMenuItem>
  ),
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
  Button,
} satisfies RteBaseComponents & RteFullscreenComponents

/** Asks with shadcn's alert dialog rather than the browser's `confirm`. */
export const renderConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: RteConfirmDialogProps) => (
  <AlertDialog open={open} onOpenChange={onOpenChange}>
    <AlertDialogContent>
      <AlertDialogTitle>{title}</AlertDialogTitle>
      <AlertDialogDescription>{description}</AlertDialogDescription>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction onClick={onConfirm}>
          {confirmLabel}
        </AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
)
