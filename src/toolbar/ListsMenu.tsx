/**
 * @fileoverview The rich text editor toolbar's lists menu, which stands in for
 * the separate list buttons when the host collapses them.
 */

import { useTouchKeepsFocus } from '@bvandrc/react-toolkit'
import { useEditorState } from '@tiptap/react'
import { List, ListX } from 'lucide-react'

import { useMenuReturnsToEditor } from '@/hooks/useMenuReturnsToEditor'
import { cn } from '@/lib/cn'
import { getInnermostList, LISTS, type ListFeature } from '@/lib/lists'
import {
  ACTIVE_BUTTON_CLASSES,
  ToolbarButton,
  type ToolbarMenuProps,
} from './ToolbarButton'
import { WhenCheckedRadioGroup } from './WhenCheckedRadioGroup'

/** Each list's item in the menu. */
const ITEM_TEST_IDS = {
  bulletList: 'radix-rte-lists-bullet',
  orderedList: 'radix-rte-lists-numbered',
  checklist: 'radix-rte-lists-checklist',
} satisfies Record<ListFeature, string>

export type ListsMenuProps = ToolbarMenuProps & {
  /** The lists that are on, in menu order. */
  lists: readonly ListFeature[]
}

/**
 * One toolbar button for every kind of list, opening a menu to pick one.
 *
 * The menu marks the list the cursor is in, the innermost where they nest.
 * Picking another turns that list into it, and picking one outside a list
 * starts it. Inside a list, it also offers a way out of it, and inside a
 * checklist, what checking an item does, as the checklist menu does.
 */
export const ListsMenu = ({
  editor,
  containerRef,
  onToolbarOpenChange,
  askConfirm,
  components,
  lists,
}: ListsMenuProps) => {
  const {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } = components
  const currentList = useEditorState({
    editor,
    selector: ({ editor: e }) => getInnermostList(e.state),
  })

  const { triggerProps, contentProps } = useTouchKeepsFocus()
  const returnToEditor = useMenuReturnsToEditor({
    editor,
    containerRef,
    onToolbarOpenChange,
  })

  const toggleList = (list: ListFeature) =>
    LISTS[list].toggle(editor.chain().focus()).run()

  const chooseList = (value: string) => {
    const list = lists.find((feature) => feature === value)
    // Radix reports the current choice when it's picked again; toggling it
    // would take the text out of the list instead.
    if (list && list !== currentList) toggleList(list)
  }

  const TriggerIcon = currentList ? LISTS[currentList].Icon : List

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(isOpen) => isOpen && onToolbarOpenChange(true)}>
      <DropdownMenuTrigger asChild {...triggerProps}>
        {/* No `isActive`: this opens a menu rather than toggling formatting,
            so it shouldn't report itself as pressed. */}
        <ToolbarButton
          label="Lists"
          data-testid="radix-rte-lists"
          className={cn(currentList && ACTIVE_BUTTON_CLASSES)}>
          <TriggerIcon />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        {...contentProps}
        align="start"
        data-testid="radix-rte-lists-menu"
        {...returnToEditor}>
        <DropdownMenuRadioGroup
          aria-label="List type"
          value={currentList ?? ''}
          onValueChange={chooseList}>
          {lists.map((list) => {
            const { label, Icon } = LISTS[list]
            return (
              <DropdownMenuRadioItem
                key={list}
                value={list}
                data-testid={ITEM_TEST_IDS[list]}>
                <Icon aria-hidden />
                {label}
              </DropdownMenuRadioItem>
            )
          })}
        </DropdownMenuRadioGroup>
        {currentList === 'checklist' && (
          <>
            <DropdownMenuSeparator />
            <WhenCheckedRadioGroup
              editor={editor}
              askConfirm={askConfirm}
              components={components}
            />
          </>
        )}
        {currentList && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              label="Remove list"
              icon={ListX}
              data-testid="radix-rte-lists-remove"
              onSelect={() => toggleList(currentList)}
            />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
