/**
 * @fileoverview The parts and render helper the editor's tests share.
 */

import { forwardRef } from 'react'
import { render } from '@testing-library/react'
import { Dialog, DropdownMenu } from 'radix-ui'
import type { DistributedOmit } from 'type-fest'
import type { Mock } from 'vitest'

import type {
  RteBaseComponents,
  RteFullscreenComponents,
} from '@/lib/components'
import { RichTextEditor } from '@/RichTextEditor'
import type { RteFullscreenAllowedProps } from '@/RteFullscreenAllowed'

/** The editor's props, less the parts `renderEditor` fills in. */
type EditorProps = DistributedOmit<RteFullscreenAllowedProps, 'components'>

// Radix's own parts, unstyled, the way a host with no design system of its
// own could pass them. The menus and the dialog are portalled, as a host's
// usually are. Each part the editor hands a ref to forwards it, as React 18
// needs.
export const BASE_COMPONENTS = {
  // Radix has no field; a bare `div`.
  Field: forwardRef<HTMLDivElement, React.ComponentPropsWithoutRef<'div'>>(
    (props, ref) => <div ref={ref} {...props} />
  ),
  DropdownMenu: DropdownMenu.Root,
  DropdownMenuTrigger: DropdownMenu.Trigger,
  DropdownMenuContent: forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof DropdownMenu.Content>
  >((props, ref) => (
    <DropdownMenu.Portal>
      <DropdownMenu.Content ref={ref} {...props} />
    </DropdownMenu.Portal>
  )),
  // Radix's item takes neither a `label` nor an `icon`, so they become its
  // children here.
  DropdownMenuItem: ({ label, icon: IconComponent, variant: _, ...props }) => (
    <DropdownMenu.Item {...props}>
      {IconComponent && <IconComponent />}
      {label}
    </DropdownMenu.Item>
  ),
  DropdownMenuRadioGroup: DropdownMenu.RadioGroup,
  DropdownMenuRadioItem: DropdownMenu.RadioItem,
  DropdownMenuSeparator: DropdownMenu.Separator,
} satisfies RteBaseComponents

export const FULLSCREEN_COMPONENTS = {
  Dialog: Dialog.Root,
  DialogContent: forwardRef<
    HTMLDivElement,
    React.ComponentPropsWithoutRef<typeof Dialog.Content> & {
      overlayClassName?: string
    }
  >(({ overlayClassName, ...props }, ref) => (
    <Dialog.Portal>
      <Dialog.Overlay className={overlayClassName} />
      <Dialog.Content ref={ref} {...props} />
    </Dialog.Portal>
  )),
  DialogTitle: Dialog.Title,
  DialogClose: Dialog.Close,
  // Radix has no button; a bare one, leaving out the styling props.
  Button: forwardRef<
    HTMLButtonElement,
    React.ComponentPropsWithoutRef<'button'> & {
      variant?: 'outline' | 'ghost'
      size?: 'sm' | 'icon'
    }
  >(({ variant: _variant, size: _size, ...props }, ref) => (
    <button ref={ref} {...props} />
  )),
} satisfies RteFullscreenComponents

/** Every part, for an editor with full screen allowed. */
export const ALL_COMPONENTS = { ...BASE_COMPONENTS, ...FULLSCREEN_COMPONENTS }

/**
 * Renders the editor, with every part, and returns its live contenteditable
 * element.
 *
 * `before` and `after` render beside it, for a case that needs something else
 * on the page, and `wrapper` around it, for one that needs it inside something;
 * `rerenderEditor` renders it again with new props.
 */
export const renderEditor = (
  props: Partial<EditorProps> = {},
  {
    before,
    after,
    wrapper,
  }: {
    before?: React.ReactNode
    after?: React.ReactNode
    wrapper?: React.JSXElementConstructor<{ children: React.ReactNode }>
  } = {}
): {
  editor: HTMLElement
  onChange: Mock<EditorProps['onChange']>
  rerenderEditor: (nextProps: Partial<EditorProps>) => void
} => {
  const onChange = vi.fn<EditorProps['onChange']>()
  const buildTree = (treeProps: Partial<EditorProps>) => (
    <>
      {before}
      <RichTextEditor
        {...(treeProps as EditorProps)}
        value={treeProps.value ?? null}
        onChange={onChange}
        components={ALL_COMPONENTS}
      />
      {after}
    </>
  )
  const { rerender } = render(buildTree(props), { wrapper })
  const editor = document.querySelector<HTMLElement>('[contenteditable="true"]')
  if (!editor) throw new Error('editor never rendered')
  return {
    editor,
    onChange,
    rerenderEditor: (nextProps: Partial<EditorProps>) =>
      rerender(buildTree(nextProps)),
  }
}
