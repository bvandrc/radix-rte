/**
 * @fileoverview The rich text editor's checklist extensions.
 *
 * Adds the per-list choice of what a checked item does, and removes checked
 * items from lists set to delete them. The menu for it is in
 * `toolbar/ChecklistMenu`, and the strikethrough is in `styles.css`.
 */

import { Extension } from '@tiptap/core'
import {
  TaskList as Checklist,
  TaskItem as ChecklistItem,
} from '@tiptap/extension-list'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Mapping } from '@tiptap/pm/transform'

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
 * Marks a transaction that loads content from outside the editor, such as a
 * new `value`, whose checked items count as already checked rather than
 * newly so.
 */
export const LOADED_CONTENT_META = 'radixRteLoadedContent'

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

/**
 * Deletes each item checked in a checklist set to delete them, and the
 * checklist itself once its last item goes.
 *
 * Only an item that becomes checked goes. One already checked stays, so a
 * list switched to deleting, or loaded with checked items, keeps them.
 */
const deleteCheckedItemsPlugin = new Plugin({
  key: new PluginKey(PLUGIN_NAME),
  // An `appendTransaction` (rather than a `ChecklistItem` node view override),
  // so it sees every way a checkbox can get checked.
  appendTransaction: (transactions, oldState, newState) => {
    if (
      !transactions.some((transaction) => transaction.docChanged) ||
      transactions.some((transaction) =>
        transaction.getMeta(LOADED_CONTENT_META)
      )
    ) {
      return null
    }

    // Where each item that was already checked before these transactions
    // starts now. Built only once a list set to delete has a checked item.
    let wasCheckedCache: Set<number> | undefined
    const getWasChecked = () => {
      if (wasCheckedCache) return wasCheckedCache
      const mapping = new Mapping()
      for (const transaction of transactions) {
        mapping.appendMapping(transaction.mapping)
      }
      wasCheckedCache = new Set()
      oldState.doc.descendants((node, pos) => {
        if (node.type.name === ChecklistItem.name && node.attrs.checked) {
          wasCheckedCache?.add(mapping.map(pos))
        }
      })
      return wasCheckedCache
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

      const itemRanges: { from: number; to: number }[] = []
      node.forEach((item, offset) => {
        // `+ 1` steps inside the list's opening token.
        const from = pos + 1 + offset
        if (item.attrs.checked && !getWasChecked().has(from)) {
          itemRanges.push({ from, to: from + item.nodeSize })
        }
      })
      if (itemRanges.length < node.childCount) {
        ranges.push(...itemRanges)
      } else {
        // Every item is going: drop the whole list rather than leave one with
        // no items, which the schema (`taskItem+`) doesn't allow.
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
 * a keyboard shortcut. Items already checked when a list is switched to
 * deleting, or loaded, stay.
 */
export const DeleteCheckedItems = Extension.create({
  name: PLUGIN_NAME,
  addProseMirrorPlugins() {
    return [deleteCheckedItemsPlugin]
  },
})
