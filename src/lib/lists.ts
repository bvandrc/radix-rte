/**
 * @fileoverview The editor's list features, as the toolbar shows them, whether
 * as buttons of their own or items in the lists menu.
 */

import type { ChainedCommands } from '@tiptap/core'
import { BulletList, OrderedList } from '@tiptap/extension-list'
import type { EditorState } from '@tiptap/pm/state'
import { List, ListOrdered, ListTodo, type LucideIcon } from 'lucide-react'

import { ChecklistWithWhenChecked } from '@/extensions/checklist'
import type { RteFeature } from './features'

/** The list features, in toolbar order. */
export const LIST_FEATURES = [
  'bulletList',
  'orderedList',
  'checklist',
] as const satisfies readonly RteFeature[]

export type ListFeature = (typeof LIST_FEATURES)[number]

export const isListFeature = (feature: RteFeature): feature is ListFeature =>
  LIST_FEATURES.some((list) => list === feature)

/** What the toolbar shows for one kind of list, and how it toggles it. */
export type ListSpec = {
  label: string
  Icon: LucideIcon
  /** The list's node name, as `isActive` checks for it. */
  name: string
  /** Wraps the selection in this kind of list, turns another kind into it, or lifts it out of this kind. */
  toggle: (chain: ChainedCommands) => ChainedCommands
}

export const LISTS = {
  bulletList: {
    label: 'Bullet list',
    Icon: List,
    name: BulletList.name,
    toggle: (chain) => chain.toggleBulletList(),
  },
  orderedList: {
    label: 'Numbered list',
    Icon: ListOrdered,
    name: OrderedList.name,
    toggle: (chain) => chain.toggleOrderedList(),
  },
  checklist: {
    label: 'Checklist',
    Icon: ListTodo,
    name: ChecklistWithWhenChecked.name,
    toggle: (chain) => chain.toggleTaskList(),
  },
} satisfies Record<ListFeature, ListSpec>

/**
 * The innermost list the selection starts in, or `null` outside any.
 *
 * The innermost, because that's the one a list's toggle changes.
 */
export const getInnermostList = ({
  selection: { $from },
}: EditorState): ListFeature | null => {
  for (let depth = $from.depth; depth > 0; depth--) {
    const { name } = $from.node(depth).type
    const list = LIST_FEATURES.find((feature) => LISTS[feature].name === name)
    if (list) return list
  }
  return null
}
