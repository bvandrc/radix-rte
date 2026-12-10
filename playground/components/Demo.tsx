import { useId, useState } from 'react'
import { Button } from '@dev-shared/components/Button'

export type DemoProps = {
  title: string
  description: React.ReactNode
  initialValue: string | null
  /** Renders the editor, given the value and setter it shares with the HTML shown below it. */
  children: (field: {
    value: string | null
    onChange: (value: string | null) => void
  }) => React.ReactNode
}

/** One editor setup, with buttons that set its value from outside, and the HTML it reports. */
export const Demo = ({
  title,
  description,
  initialValue,
  children,
}: DemoProps) => {
  const [value, setValue] = useState(initialValue)
  const titleId = useId()

  return (
    <section
      aria-labelledby={titleId}
      className="space-y-3 rounded-lg border p-4">
      <header className="flex justify-between gap-2">
        <div>
          <h2 id={titleId} className="font-semibold">
            {title}
          </h2>
          <p className="text-muted-foreground text-sm">{description}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setValue(initialValue)}>
            Reset
          </Button>
          <Button variant="outline" size="sm" onClick={() => setValue(null)}>
            Clear
          </Button>
        </div>
      </header>
      {children({ value, onChange: setValue })}
      <details className="text-sm">
        <summary className="text-muted-foreground">Value</summary>
        <pre className="mt-2 max-h-64 overflow-auto whitespace-pre-wrap rounded-md bg-secondary p-3 text-xs">
          {value === null ? 'null' : value}
        </pre>
      </details>
    </section>
  )
}
