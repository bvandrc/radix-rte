/**
 * @fileoverview The rich text editor toolbar's checklist menu.
 *
 * The extension it drives is in `extensions/checklist`.
 */

import { useRef } from 'react'
import { useTouchKeepsFocus } from '@bvandrc/react-toolkit'
import { useEditorState } from '@tiptap/react'
import { ListTodo, Trash2 } from 'lucide-react'

import {
  ChecklistWithWhenChecked,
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

/**
 * The toolbar's checklist button, and the menu it opens inside a checklist.
 *
 * Outside a checklist, tapping it inserts one. Inside one, tapping it opens a
 * menu — same interaction as `TableMenu` — with what checking an item does
 * (strike it through, leave it, or delete it) and a way to remove the
 * checklist.
 */
export const ChecklistMenu = ({
  editor,
  containerRef,
  onToolbarOpenChange,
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
            chain()
              .updateAttributes(ChecklistWithWhenChecked.name, {
                whenChecked: value,
              })
              .run()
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
