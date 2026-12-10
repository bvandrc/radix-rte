/**
 * @fileoverview The rich text editor's checklist extensions.
 *
 * Adds the per-list choice of what a checked item does, and removes checked
 * items from lists set to delete them. The menu choice for it is in
 * `toolbar/WhenCheckedRadioGroup`, and the strikethrough is in `styles.css`.
 */

import { Extension } from '@tiptap/core'
import { TaskList as Checklist } from '@tiptap/extension-list'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { Plugin, PluginKey } from '@tiptap/pm/state'

const PLUGIN_NAME = 'deleteCheckedItems'

/** What a checklist does with an item once it's checked. */
export const WHEN_CHECKED = {
  /** Strike it through and mute it, the default. */
  STRIKE: 'strike',
  /** Leave it looking as it did. */
  KEEP: 'keep',
  /** Delete it. */
  DELETE: 'delete',
} as const

export type WhenChecked = (typeof WHEN_CHECKED)[keyof typeof WHEN_CHECKED]

/** Persists a checklist's `whenChecked` on its `<ul>`, unless it's the default. */
const WHEN_CHECKED_ATTR = 'data-when-checked'

/** How lists saved before `whenChecked` marked deleting checked items. */
const LEGACY_AUTO_DELETE_ATTR = 'data-auto-delete'

const isWhenChecked = (value: string | null): value is WhenChecked =>
  Object.values<string | null>(WHEN_CHECKED).includes(value)

/**
 * Adds a per-list `whenChecked` choice, persisted as `data-when-checked` on the
 * `<ul>` unless it's the default, `strike`.
 */
export const ChecklistWithWhenChecked = Checklist.extend({
  addAttributes() {
    return {
      ...this.parent?.(),
      whenChecked: {
        default: WHEN_CHECKED.STRIKE,
        // `parseHTML`/`renderHTML` are explicit because Tiptap's default would
        // render a bare `whenChecked="..."` attribute (off the `data-*`
        // convention `data-checked`/`data-type` use) on every list, even the
        // default.
        parseHTML: (element): WhenChecked => {
          const value = element.getAttribute(WHEN_CHECKED_ATTR)
          if (isWhenChecked(value)) return value
          return element.getAttribute(LEGACY_AUTO_DELETE_ATTR) === 'true'
            ? WHEN_CHECKED.DELETE
            : WHEN_CHECKED.STRIKE
        },
        renderHTML: ({ whenChecked }) =>
          whenChecked === WHEN_CHECKED.STRIKE
            ? {}
            : { [WHEN_CHECKED_ATTR]: whenChecked },
      },
    }
  },
})

/** The checked items directly in `checklist`, each with its offset inside it. */
export const getCheckedItems = (checklist: ProseMirrorNode) => {
  const checkedItems: { item: ProseMirrorNode; offset: number }[] = []
  checklist.forEach((item, offset) => {
    if (item.attrs.checked) checkedItems.push({ item, offset })
  })
  return checkedItems
}

/**
 * Deletes every checked item in a checklist set to delete them, and the
 * checklist itself once its last item goes.
 */
const deleteCheckedItemsPlugin = new Plugin({
  key: new PluginKey(PLUGIN_NAME),
  // An `appendTransaction` (rather than a `ChecklistItem` node view override),
  // so it sees every way a checkbox can get checked.
  appendTransaction: (transactions, _oldState, newState) => {
    if (!transactions.some((transaction) => transaction.docChanged)) {
      return null
    }

    const ranges: { from: number; to: number }[] = []
    newState.doc.descendants((node, pos) => {
      // Inside a range already going, so nothing in it needs deleting too.
      if (ranges.some(({ from, to }) => pos > from && pos < to)) return false
      if (
        node.type.name !== Checklist.name ||
        node.attrs.whenChecked !== WHEN_CHECKED.DELETE
      ) {
        return
      }

      const itemRanges = getCheckedItems(node).map(({ item, offset }) => {
        // `+ 1` steps inside the list's opening token.
        const from = pos + 1 + offset
        return { from, to: from + item.nodeSize }
      })
      if (itemRanges.length < node.childCount) {
        ranges.push(...itemRanges)
      } else {
        // Every item is going: drop the whole list. Deleting the items one by
        // one would leave it empty, which the schema (`taskItem+`) refills
        // with a blank item.
        ranges.push({ from: pos, to: pos + node.nodeSize })
      }
    })
    if (ranges.length === 0) return null

    const tr = newState.tr
    // Delete from the end backward so earlier ranges' positions stay valid.
    for (const { from, to } of ranges.reverse()) tr.delete(from, to)
    return tr
  },
})

/**
 * Removes a checklist item as soon as it's checked, for any checklist set to
 * delete them — however it got checked: clicking it, the `[x]` input rule, or
 * a keyboard shortcut.
 */
export const DeleteCheckedItems = Extension.create({
  name: PLUGIN_NAME,
  addProseMirrorPlugins() {
    return [deleteCheckedItemsPlugin]
  },
})
