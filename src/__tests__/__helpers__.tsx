/**
 * @fileoverview The render helper the editor's tests share.
 */

import { RTE_COMPONENTS } from '@dev-shared/components/rte-components'
import { render } from '@testing-library/react'
import type { DistributedOmit } from 'type-fest'
import type { Mock } from 'vitest'

import { RichTextEditor } from '@/RichTextEditor'
import type { RteFullscreenAllowedProps } from '@/RteFullscreenAllowed'

/** The editor's props, less the parts `renderEditor` fills in. */
type EditorProps = DistributedOmit<RteFullscreenAllowedProps, 'components'>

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
        components={RTE_COMPONENTS}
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
