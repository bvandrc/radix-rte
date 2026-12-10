/**
 * @fileoverview The checklist menu's choice of what checking an item does.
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

/** The checklists the menu's choice applies to: those the selection is in. */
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
 * change it.
 *
 * Choosing to delete, in a list that already has checked items, asks first
 * through `askConfirm`, since it removes them at once.
 */
export const useWhenChecked = (editor: Editor, askConfirm: RteAskConfirm) => {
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
