/**
 * @fileoverview The menu choice of what checking a checklist's item does, in
 * the checklist menu and the lists menu alike.
 */

import { WHEN_CHECKED, type WhenChecked } from '@/extensions/checklist'
import type { ToolbarMenuProps } from '@/toolbar/ToolbarButton'
import { useWhenChecked } from './hooks/useWhenChecked'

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
