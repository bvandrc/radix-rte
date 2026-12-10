/**
 * @fileoverview The rich text editor toolbar's checklist menu.
 *
 * The extension it drives is in `extensions/checklist`.
 */

import { useTouchKeepsFocus } from '@bvandrc/react-toolkit'
import { useEditorState } from '@tiptap/react'
import { Trash2 } from 'lucide-react'

import { ChecklistWithWhenChecked } from '@/extensions/checklist'
import { useMenuReturnsToEditor } from '@/hooks/useMenuReturnsToEditor'
import { LISTS } from '@/lib/lists'
import {
  ACTIVE_BUTTON_CLASSES,
  ToolbarButton,
  type ToolbarMenuProps,
} from './ToolbarButton'
import { WhenCheckedRadioGroup } from './WhenCheckedRadioGroup'

const { label: LABEL, Icon } = LISTS.checklist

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
  components,
}: ToolbarMenuProps) => {
  const {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
  } = components
  const isInList = useEditorState({
    editor,
    selector: ({ editor: e }) => e.isActive(ChecklistWithWhenChecked.name),
  })

  const { triggerProps, contentProps } = useTouchKeepsFocus()
  const returnToEditor = useMenuReturnsToEditor({
    editor,
    containerRef,
    onToolbarOpenChange,
  })

  const chain = () => editor.chain().focus()

  if (!isInList) {
    return (
      <ToolbarButton
        label={LABEL}
        data-testid="radix-rte-checklist"
        onClick={() => chain().toggleTaskList().run()}>
        <Icon />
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
          <Icon />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        {...contentProps}
        align="start"
        data-testid="radix-rte-checklist-menu"
        {...returnToEditor}>
        <WhenCheckedRadioGroup
          editor={editor}
          askConfirm={askConfirm}
          components={components}
        />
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
