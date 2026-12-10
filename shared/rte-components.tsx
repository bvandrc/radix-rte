/**
 * @fileoverview A shadcn host's parts for the editor, which both the playground
 * and the unit tests render it with.
 */

import { forwardRef } from 'react'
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

// Typed rather than `satisfies`-checked: tsdown checks the types of the whole
// program, and an inferred type here names Radix's inner packages, which fails.

/** The parts every editor needs, wired up as a shadcn host's would be. */
export const RTE_BASE_COMPONENTS: RteBaseComponents = {
  // shadcn has no field; this frame matches its input.
  Field: forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
    ({ className, ...props }, ref) => (
      <div
        ref={ref}
        className={cn(
          'rounded-md border border-input bg-transparent shadow-xs transition-[color,box-shadow] focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50 dark:bg-input/30',
          className
        )}
        {...props}
      />
    )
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
