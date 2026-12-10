/** @fileoverview The rich text editor's formatting toolbar. */

import { Fragment, useEffect, useRef } from 'react'
import { useCollapseToFit } from '@bvandrc/react-toolkit'
import type { ChainedCommands } from '@tiptap/core'
import { Table } from '@tiptap/extension-table'
import { useEditorState } from '@tiptap/react'
import { mapValues } from 'es-toolkit'
import {
  Bold,
  Italic,
  type LucideIcon,
  SquareCode,
  Strikethrough,
} from 'lucide-react'
import type { MultidimensionalReadonlyArray } from 'type-fest'

import { MARK, NODE } from '@/lib/constants'
import type { RteFeature, RteFeaturesResolved } from '@/lib/features'
import { isListFeature, LIST_FEATURES, LISTS } from '@/lib/lists'
import { ChecklistMenu } from './ChecklistMenu'
import { ListsMenu } from './ListsMenu'
import { TableMenu } from './TableMenu'
import { TableShortcuts } from './TableShortcuts'
import {
  ToolbarButton,
  type ToolbarButtonProps,
  type ToolbarMenuProps,
} from './ToolbarButton'

const ToolbarSeparator = () => (
  <div
    aria-hidden
    data-testid="radix-rte-toolbar-separator"
    className="mx-0.5 w-px shrink-0 self-stretch bg-radix-rte-divider md:mx-1.5"
  />
)

/** What the toolbar needs to render one plain button and track its state. */
type ToolbarPlainButtonSpec = Pick<ToolbarButtonProps, 'label'> & {
  testId: string
  Icon: LucideIcon
  /** The node or mark `isActive` checks for. */
  name: string
  toggle: (chain: ChainedCommands) => ChainedCommands
}

/** A button that renders itself, with a menu of its own. */
type ToolbarMenuButtonSpec = { Renderer: React.ComponentType<ToolbarMenuProps> }

type ToolbarButtonSpec = ToolbarPlainButtonSpec | ToolbarMenuButtonSpec

const isMenuButton = (
  button: ToolbarButtonSpec
): button is ToolbarMenuButtonSpec => 'Renderer' in button

/** Each feature's toolbar button: a plain one toggling the node or mark it names, or a menu. */
const BUTTONS = {
  bold: {
    label: 'Bold',
    testId: 'radix-rte-bold',
    Icon: Bold,
    name: MARK.BOLD,
    toggle: (chain) => chain.toggleBold(),
  },
  italic: {
    label: 'Italic',
    testId: 'radix-rte-italic',
    Icon: Italic,
    name: MARK.ITALIC,
    toggle: (chain) => chain.toggleItalic(),
  },
  strike: {
    label: 'Strikethrough',
    testId: 'radix-rte-strikethrough',
    Icon: Strikethrough,
    name: MARK.STRIKE,
    toggle: (chain) => chain.toggleStrike(),
  },
  bulletList: { ...LISTS.bulletList, testId: 'radix-rte-bullet-list' },
  orderedList: { ...LISTS.orderedList, testId: 'radix-rte-numbered-list' },
  checklist: { Renderer: ChecklistMenu },
  codeBlock: {
    label: 'Code block',
    testId: 'radix-rte-code-block',
    Icon: SquareCode,
    name: NODE.CODE_BLOCK,
    toggle: (chain) => chain.toggleCodeBlock(),
  },
  table: { Renderer: TableMenu },
} satisfies Record<RteFeature, ToolbarButtonSpec>

/** Every control's feature, in toolbar order, grouped between separators. */
// TODO (low priority): some day allow groups and order to be configurable by the consumer
const GROUPS = [
  ['bold', 'italic', 'strike'],
  LIST_FEATURES,
  ['codeBlock'],
  ['table'],
] as const satisfies MultidimensionalReadonlyArray<RteFeature, 2>

/** `GROUPS` cut to the features that are on, leaving out any group with none. */
const getShownGroups = (features: RteFeaturesResolved) =>
  GROUPS.map((group) => group.filter((feature) => features[feature])).filter(
    (group) => group.length > 0
  )

/** How the toolbar lays out its list controls. */
export type RteToolbarOptions = {
  /**
   * How to show the bullet list, numbered list, and checklist controls.
   *
   * - `auto`: buttons while the whole toolbar fits without scrolling, and the
   *   menu once it doesn't, judged by the toolbar's own width rather than the
   *   screen's, and kept up to date as it resizes.
   * - `buttons`: a button for each, at any width.
   * - `menu`: one button, opening a menu to pick a list from. Inside a
   *   checklist, that menu also has what checking an item does.
   *
   * With fewer than two of them on, the one left is always a button. In a
   * table, the toolbar's delete row and column buttons give way before the
   * list buttons fold.
   * @default 'auto'
   */
  lists?: 'auto' | 'buttons' | 'menu'
}

export type ToolbarProps = Pick<
  ToolbarMenuProps,
  | 'editor'
  | 'containerRef'
  | 'onToolbarOpenChange'
  | 'components'
  | 'askConfirm'
> & {
  /** Whether the collapsible wrapper around this toolbar is currently shown. */
  isOpen: boolean
  /** Which features' controls to show. */
  features: RteFeaturesResolved
  /** Pinned after the scrolling row of buttons, so it's reachable at any width. */
  pinned?: React.ReactNode
  /** How it lays out its controls. */
  options?: RteToolbarOptions
}

/**
 * The editor's formatting buttons, with the checklist and table menus, the
 * lists menu where `options` collapses the list buttons into one, and
 * whatever's `pinned` at its end.
 */
export const Toolbar = ({
  editor,
  containerRef,
  onToolbarOpenChange,
  components,
  askConfirm,
  isOpen,
  features,
  pinned,
  options: { lists: listsLayout = 'auto' } = {},
}: ToolbarProps) => {
  const active = useEditorState({
    editor,
    selector: ({ editor: e }) =>
      // A menu tracks its own state, so it's never active here.
      mapValues(
        BUTTONS,
        (button: ToolbarButtonSpec) =>
          !isMenuButton(button) && e.isActive(button.name)
      ),
  })

  const chain = () => editor.chain().focus()

  // The buttons row scrolls rather than wraps (below), so it needs a scroll
  // position -- start it at the first buttons every time this reopens,
  // rather than wherever a prior open happened to leave it (observed
  // drifting there, seemingly from the collapsible wrapper's own height
  // transition interacting with the browser's scroll handling).
  const buttonsRowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (isOpen) buttonsRowRef.current?.scrollTo({ left: 0 })
  }, [isOpen])

  const isInTable = useEditorState({
    editor,
    selector: ({ editor: e }) => features.table && e.isActive(Table.name),
  })
  // The table's delete buttons only earn a place when every other button
  // fits beside them; past that, they're left to the table menu.
  const tableShortcutsDontFit = useCollapseToFit({
    rowRef: buttonsRowRef,
    isEnabled: isInTable,
  })
  const showTableShortcuts = isInTable && !tableShortcutsDontFit

  const listsOn = LIST_FEATURES.filter((feature) => features[feature])
  // A menu of one would only add a tap.
  const canCollapseLists = listsOn.length > 1
  const listsDontFit = useCollapseToFit({
    rowRef: buttonsRowRef,
    // Measured only once the delete buttons are gone, so they give up their
    // room before the list buttons fold.
    isEnabled:
      canCollapseLists && listsLayout === 'auto' && !showTableShortcuts,
  })
  const showListsMenu =
    canCollapseLists && (listsLayout === 'menu' || listsDontFit)

  const menuProps = {
    editor,
    containerRef,
    onToolbarOpenChange,
    components,
    askConfirm,
  } satisfies ToolbarMenuProps

  const renderButton = (feature: RteFeature) => {
    if (showListsMenu && isListFeature(feature)) {
      // The menu takes the first list's place, and the rest's.
      return feature === listsOn[0] ? (
        <ListsMenu key="lists" {...menuProps} lists={listsOn} />
      ) : null
    }
    const button: ToolbarButtonSpec = BUTTONS[feature]
    if (isMenuButton(button)) {
      return <button.Renderer key={feature} {...menuProps} />
    }
    const { label, testId, Icon, toggle } = button
    return (
      <ToolbarButton
        key={feature}
        label={label}
        data-testid={testId}
        isActive={active[feature]}
        onClick={() => toggle(chain()).run()}>
        <Icon />
      </ToolbarButton>
    )
  }

  return (
    <div
      data-testid="radix-rte-toolbar"
      className="flex border-b border-radix-rte-divider">
      {/* The formatting controls scroll rather than wrap: at mobile button
          sizes they're wider than a phone, and a second row would push the
          text itself off-screen. */}
      <div
        ref={buttonsRowRef}
        data-testid="radix-rte-toolbar-row"
        className="flex flex-1 gap-0.5 overflow-x-auto px-1.5 py-1">
        {/* Separators fall between the groups left with a control in them,
            so turning a whole group's features off leaves no stray divider. */}
        {getShownGroups(features).map((group, i) => (
          <Fragment key={group.join()}>
            {i > 0 && <ToolbarSeparator />}
            {group.map(renderButton)}
          </Fragment>
        ))}
        {/* Right after the table menu, since the table's group comes last. */}
        {showTableShortcuts && <TableShortcuts editor={editor} />}
      </div>
      {pinned && (
        <div className="flex shrink-0 items-center border-l border-radix-rte-divider px-1.5 py-1">
          {pinned}
        </div>
      )}
    </div>
  )
}
