import { useId } from 'react'
import { cn } from '@dev-shared/lib/cn'

export type SelectProps<T extends string> = Omit<
  React.ComponentProps<'select'>,
  'id' | 'value' | 'onChange' | 'children'
> & {
  label: string
  value: T
  /** Each choice, shown as its own value, in menu order. */
  options: readonly T[]
  onValueChange: (value: T) => void
}

/** A labeled native select for a playground setting, typed to its options. */
export const Select = <T extends string>({
  label,
  value,
  options,
  onValueChange,
  className,
  ...props
}: SelectProps<T>) => {
  const id = useId()

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor={id}>{label}</label>
      <select
        {...props}
        id={id}
        value={value}
        onChange={(e) => {
          // Matched back to the options rather than cast, so `T` holds.
          const option = options.find((choice) => choice === e.target.value)
          if (option) onValueChange(option)
        }}
        className={cn('rounded-md border bg-background px-2 py-1', className)}>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </div>
  )
}
