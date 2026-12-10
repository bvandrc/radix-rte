/**
 * @fileoverview A plain host's parts for the editor, built on Radix as shadcn's
 * are, which both the playground and the unit tests render it with.
 */

import { forwardRef } from 'react'
import type {
  RteBaseComponents,
  RteConfirmDialogProps,
  RteFullscreenComponents,
} from '@bvandrc/radix-rich-text-editor'
import { AlertDialog } from 'radix-ui'

import { Button } from './components/Button'
import {
  DIALOG_CONTENT_CLASSES,
  DIALOG_OVERLAY_CLASSES,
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

// Typed rather than `satisfies`-checked: tsdown checks the types of the whole
// program, and an inferred type here names Radix's inner packages, which fails.

/** The parts every editor needs. */
export const RTE_BASE_COMPONENTS: RteBaseComponents = {
  Field: forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
    ({ className, ...props }, ref) => (
      <div
        ref={ref}
        className={cn(
          'rounded-md border focus-within:border-foreground',
          className
        )}
        {...props}
      />
    )
  ),
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  // The menu item takes neither a `label` nor an `icon`, so they become its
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
}

/** The parts the full-screen dialog needs. */
export const RTE_FULLSCREEN_COMPONENTS: RteFullscreenComponents = {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogClose,
  Button,
}

/** Every part, for an editor with full screen allowed. */
export const RTE_COMPONENTS: RteBaseComponents & RteFullscreenComponents = {
  ...RTE_BASE_COMPONENTS,
  ...RTE_FULLSCREEN_COMPONENTS,
}

/** Asks with Radix's alert dialog rather than the browser's `confirm`. */
export const renderConfirmDialog = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
}: RteConfirmDialogProps) => (
  <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
    <AlertDialog.Portal>
      <AlertDialog.Overlay className={DIALOG_OVERLAY_CLASSES} />
      <AlertDialog.Content className={cn(DIALOG_CONTENT_CLASSES, 'space-y-4')}>
        <AlertDialog.Title className="font-semibold">{title}</AlertDialog.Title>
        <AlertDialog.Description className="text-muted-foreground text-sm">
          {description}
        </AlertDialog.Description>
        <div className="flex justify-end gap-2">
          <AlertDialog.Cancel asChild>
            <Button variant="outline">Cancel</Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action asChild>
            <Button variant="destructive" onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </AlertDialog.Action>
        </div>
      </AlertDialog.Content>
    </AlertDialog.Portal>
  </AlertDialog.Root>
)
