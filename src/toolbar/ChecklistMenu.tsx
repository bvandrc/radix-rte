/**
 * @fileoverview The rich text editor toolbar's checklist menu.
 *
 * The extension it drives is in `extensions/checklist`.
 */

import { useRef } from 'react'
import { useTouchKeepsFocus } from '@bvandrc/react-toolkit'
import { findParentNode } from '@tiptap/core'
import type { Node as ProseMirrorNode } from '@tiptap/pm/model'
import { type Editor, useEditorState } from '@tiptap/react'
import { sumBy } from 'es-toolkit'
import { ListTodo, Trash2 } from 'lucide-react'

import {
  ChecklistWithWhenChecked,
  getCheckedItems,
  WHEN_CHECKED,
  type WhenChecked,
} from '@/extensions/checklist'
import {
  ACTIVE_BUTTON_CLASSES,
  ToolbarButton,
  type ToolbarMenuProps,
} from './ToolbarButton'

/** The menu's choices for what checking an item does, in menu order. */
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
 * The toolbar's checklist button, and the menu it opens inside a checklist.
 *
 * Outside a checklist, tapping it inserts one. Inside one, tapping it opens a
 * menu — same interaction as `TableMenu` — with what checking an item does
 * (strike it through, leave it, or delete it) and a way to remove the
 * checklist. Choosing to delete, in a list that already has checked items,
 * asks first through `askConfirm`, since it removes them at once.
 */
export const ChecklistMenu = ({
  editor,
  containerRef,
  onToolbarOpenChange,
  askConfirm,
  components: {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  },
}: ToolbarMenuProps) => {
  const isInList = useEditorState({
    editor,
    selector: ({ editor: e }) => e.isActive(ChecklistWithWhenChecked.name),
  })
  const whenChecked = useEditorState({
    editor,
    selector: ({ editor: e }): WhenChecked =>
      e.getAttributes(ChecklistWithWhenChecked.name).whenChecked ??
      WHEN_CHECKED.STRIKE,
  })

  const wasDismissedFromElsewhere = useRef(false)
  const { triggerProps, contentProps } = useTouchKeepsFocus()

  const chain = () => editor.chain().focus()

  const setWhenChecked = (value: string) =>
    chain()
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

  if (!isInList) {
    return (
      <ToolbarButton
        label="Checklist"
        data-testid="radix-rte-checklist"
        onClick={() => chain().toggleTaskList().run()}>
        <ListTodo />
      </ToolbarButton>
    )
  }

  return (
    <DropdownMenu
      modal={false}
      onOpenChange={(isOpen) => isOpen && onToolbarOpenChange(true)}>
      <DropdownMenuTrigger asChild {...triggerProps}>
        <ToolbarButton
          label="Checklist options"
          data-testid="radix-rte-checklist"
          className={ACTIVE_BUTTON_CLASSES}>
          <ListTodo />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        {...contentProps}
        align="start"
        data-testid="radix-rte-checklist-menu"
        onInteractOutside={(e) => {
          const target = e.detail.originalEvent.target
          wasDismissedFromElsewhere.current = !(
            target instanceof Node && containerRef.current?.contains(target)
          )
        }}
        onCloseAutoFocus={(e) => {
          e.preventDefault()
          const keepEditing = !wasDismissedFromElsewhere.current
          if (keepEditing) editor.commands.focus()
          onToolbarOpenChange(keepEditing)
          wasDismissedFromElsewhere.current = false
        }}>
        <DropdownMenuRadioGroup
          aria-label="When an item is checked"
          value={whenChecked}
          onValueChange={(value) => {
            // Radix reports the current choice when it's picked again; updating
            // the list anyway would add a step that changes nothing to undo.
            if (value === whenChecked) return
            const checkedCount =
              value === WHEN_CHECKED.DELETE
                ? getSelectedCheckedCount(editor)
                : 0
            if (checkedCount > 0) void confirmDelete(checkedCount)
            else setWhenChecked(value)
          }}>
          {WHEN_CHECKED_OPTIONS.map(({ value, label, testId }) => (
            <DropdownMenuRadioItem
              key={value}
              value={value}
              data-testid={testId}>
              {label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          label="Remove checklist"
          icon={Trash2}
          data-testid="radix-rte-checklist-remove"
          variant="destructive"
          onSelect={() => chain().toggleTaskList().run()}
        />
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
