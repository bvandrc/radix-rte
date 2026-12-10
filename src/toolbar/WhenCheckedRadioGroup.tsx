/**
 * @fileoverview The menu choice of what checking a checklist's item does, in
 * the checklist menu and the lists menu alike.
 */

import { findParentNode } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { type Editor, useEditorState } from '@tiptap/react'
import { sumBy } from 'es-toolkit'

import {
  ChecklistWithWhenChecked,
  getCheckedItems,
  WHEN_CHECKED,
  type WhenChecked,
} from '@/extensions/checklist'
import type { RteAskConfirm } from '@/hooks/useConfirmDialog'
import type { ToolbarMenuProps } from './ToolbarButton'

/** The checklists the choice applies to: those the selection is in. */
const getSelectedChecklists = (editor: Editor) => {
  const { selection, doc } = editor.state
  const isChecklist = (node: ProseMirrorNode) =>
    node.type.name === ChecklistWithWhenChecked.name
  const checklists = new Set<ProseMirrorNode>()
  // The innermost one around the cursor, and with a range selected, every one
  // starting inside it, as `updateAttributes` picks them.
  const closest = findParentNode(isChecklist)(selection)
  if (closest) checklists.add(closest.node)
  if (!selection.empty) {
    doc.nodesBetween(selection.from, selection.to, (node, pos) => {
      if (pos >= selection.from && isChecklist(node)) checklists.add(node)
    })
  }
  return checklists
}

/** How many items setting the selected checklists to delete would remove at once. */
const getSelectedCheckedCount = (editor: Editor) =>
  sumBy(
    [...getSelectedChecklists(editor)],
    (checklist) => getCheckedItems(checklist).length
  )

/**
 * The selected checklist's choice of what checking an item does, and a way to
 * change it, asking first as `WhenCheckedRadioGroup` describes.
 */
const useWhenChecked = (editor: Editor, askConfirm: RteAskConfirm) => {
  const whenChecked = useEditorState({
    editor,
    selector: ({ editor: e }): WhenChecked =>
      e.getAttributes(ChecklistWithWhenChecked.name).whenChecked ??
      WHEN_CHECKED.STRIKE,
  })

  const setWhenChecked = (value: string) =>
    editor
      .chain()
      .focus()
      .updateAttributes(ChecklistWithWhenChecked.name, { whenChecked: value })
      .run()

  const confirmDelete = async (checkedCount: number) => {
    const items =
      checkedCount === 1
        ? 'the checked item'
        : `the ${checkedCount} checked items`
    const isConfirmed = await askConfirm({
      title: 'Delete items when checked?',
      description: `This also deletes ${items} now.`,
      confirmLabel: 'Delete',
    })
    if (isConfirmed) setWhenChecked(WHEN_CHECKED.DELETE)
  }

  const chooseWhenChecked = (value: string) => {
    // Radix reports the current choice when it's picked again; updating the
    // list anyway would add a step that changes nothing to undo.
    if (value === whenChecked) return
    const checkedCount =
      value === WHEN_CHECKED.DELETE ? getSelectedCheckedCount(editor) : 0
    if (checkedCount > 0) void confirmDelete(checkedCount)
    else setWhenChecked(value)
  }

  return { whenChecked, chooseWhenChecked }
}

/** The choices for what checking an item does, in menu order. */
const WHEN_CHECKED_OPTIONS = [
  {
    value: WHEN_CHECKED.STRIKE,
    label: 'Strike through checked items',
    testId: 'radix-rte-checklist-strike-checked',
  },
  {
    value: WHEN_CHECKED.KEEP,
    label: 'Leave checked items as they are',
    testId: 'radix-rte-checklist-keep-checked',
  },
  {
    value: WHEN_CHECKED.DELETE,
    label: 'Delete items when checked',
    testId: 'radix-rte-checklist-auto-delete',
  },
] satisfies {
  value: WhenChecked
  label: string
  testId: string
}[]

export type WhenCheckedRadioGroupProps = Pick<
  ToolbarMenuProps,
  'editor' | 'askConfirm'
> & {
  components: Pick<
    ToolbarMenuProps['components'],
    'DropdownMenuRadioGroup' | 'DropdownMenuRadioItem'
  >
}

/**
 * Whether the selected checklist strikes a checked item through, leaves it, or
 * deletes it.
 *
 * Choosing to delete, in a list that already has checked items, asks first
 * through `askConfirm`, since it removes them at once.
 */
export const WhenCheckedRadioGroup = ({
  editor,
  askConfirm,
  components: { DropdownMenuRadioGroup, DropdownMenuRadioItem },
}: WhenCheckedRadioGroupProps) => {
  const { whenChecked, chooseWhenChecked } = useWhenChecked(editor, askConfirm)

  return (
    <DropdownMenuRadioGroup
      aria-label="When an item is checked"
      value={whenChecked}
      onValueChange={chooseWhenChecked}>
      {WHEN_CHECKED_OPTIONS.map(({ value, label, testId }) => (
        <DropdownMenuRadioItem key={value} value={value} data-testid={testId}>
          {label}
        </DropdownMenuRadioItem>
      ))}
    </DropdownMenuRadioGroup>
  )
}
