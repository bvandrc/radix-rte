/**
 * @fileoverview The table actions the toolbar also gives buttons of their own,
 * beside the table menu, when it has the room.
 */

import { Table } from '@tiptap/extension-table'
import { useEditorState } from '@tiptap/react'

import { DeleteColumnsIcon, DeleteRowsIcon } from '@/icons'
import { ToolbarButton, type ToolbarMenuProps } from './ToolbarButton'

/**
 * Delete row and delete column buttons, while the caret is in a table.
 *
 * Both stay in the table menu too, the way to them when these don't fit.
 */
export const TableShortcuts = ({
  editor,
}: Pick<ToolbarMenuProps, 'editor'>) => {
  const isInTable = useEditorState({
    editor,
    selector: ({ editor: e }) => e.isActive(Table.name),
  })

  if (!isInTable) return null

  const chain = () => editor.chain().focus()

  return (
    <>
      <ToolbarButton
        label="Delete row"
        data-testid="radix-rte-table-delete-row-btn"
        onClick={() => chain().deleteRow().run()}>
        <DeleteRowsIcon />
      </ToolbarButton>
      <ToolbarButton
        label="Delete column"
        data-testid="radix-rte-table-delete-column-btn"
        onClick={() => chain().deleteColumn().run()}>
        <DeleteColumnsIcon />
      </ToolbarButton>
    </>
  )
}
