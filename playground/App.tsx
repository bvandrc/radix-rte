import { useEffect, useId, useState } from 'react'
import {
  RichTextEditor,
  RteNoFullscreen,
  type RteToolbarOptions,
} from '@bvandrc/radix-rich-text-editor'
import { Button } from '@dev-shared/components/Button'
import {
  RTE_COMPONENTS,
  renderConfirmDialog,
} from '@dev-shared/components/rte-components'
import { MoonIcon, SunIcon } from 'lucide-react'
import { useDarkMode } from 'usehooks-ts'

import { Demo } from './components/Demo'
import { BASIC_HTML, EVERY_FEATURE_HTML, LONG_HTML } from './sample-content'

type ListsLayout = NonNullable<RteToolbarOptions['lists']>

/** Every value of the toolbar's `lists` option, the default first. */
const LISTS_LAYOUTS = [
  'auto',
  'buttons',
  'menu',
] as const satisfies readonly ListsLayout[]

/** Stands in for a save to a server, so the full-screen Save button can be tried. */
const fakeSave = () =>
  new Promise<boolean>((resolve) => setTimeout(() => resolve(true), 500))

export const App = () => {
  const { isDarkMode, toggle } = useDarkMode()
  const [isToolbarVisible, setIsToolbarVisible] = useState(false)
  const [listsLayout, setListsLayout] = useState<ListsLayout>('auto')
  const listsSelectId = useId()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode)
  }, [isDarkMode])

  return (
    <main className="mx-auto max-w-3xl space-y-6 p-4">
      <header className="flex justify-between gap-4">
        <div>
          <h1 className="font-bold text-2xl">Rich text editor playground</h1>
          <p className="text-muted-foreground text-sm">
            Running from{' '}
            <code>{import.meta.env.MODE === 'dist' ? 'dist/' : 'src/'}</code>
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label={isDarkMode ? 'Use light mode' : 'Use dark mode'}
          onClick={toggle}>
          {isDarkMode ? <SunIcon /> : <MoonIcon />}
        </Button>
      </header>

      <Demo
        title="Every feature"
        description={`Full screen with a Save button, and an alert dialog of its own to confirm deleting checked items. Drag the box's corner to narrow it, to see 'auto' fold the list buttons into a menu. Toolbar ${isToolbarVisible ? 'showing' : 'hidden'}.`}
        initialValue={EVERY_FEATURE_HTML}>
        {(field) => (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm">
              <label htmlFor={listsSelectId}>toolbar.lists</label>
              <select
                id={listsSelectId}
                value={listsLayout}
                onChange={(e) => {
                  const layout = LISTS_LAYOUTS.find(
                    (value) => value === e.target.value
                  )
                  if (layout) setListsLayout(layout)
                }}
                className="rounded-md border bg-background px-2 py-1">
                {LISTS_LAYOUTS.map((layout) => (
                  <option key={layout} value={layout}>
                    {layout}
                  </option>
                ))}
              </select>
            </div>
            <div className="min-w-40 resize-x overflow-hidden p-1">
              <RichTextEditor
                {...field}
                label="Every feature"
                components={RTE_COMPONENTS}
                renderConfirmDialog={renderConfirmDialog}
                onSave={fakeSave}
                onToolbarVisibleChange={setIsToolbarVisible}
                toolbar={{ lists: listsLayout }}
              />
            </div>
          </div>
        )}
      </Demo>

      <Demo
        title="No full screen"
        description="RteNoFullscreen, with no renderConfirmDialog, so it asks with the browser's confirm."
        initialValue={EVERY_FEATURE_HTML}>
        {(field) => (
          <RteNoFullscreen
            {...field}
            label="No full screen"
            components={RTE_COMPONENTS}
          />
        )}
      </Demo>

      <Demo
        title="Block features off"
        description="Checklists, code blocks, and tables turned off."
        initialValue={BASIC_HTML}>
        {(field) => (
          <RichTextEditor
            {...field}
            label="Block features off"
            components={RTE_COMPONENTS}
            features={{ checklist: false, codeBlock: false, table: false }}
          />
        )}
      </Demo>

      <Demo
        title="Capped height"
        description="A max-h-48 on the field, so the text scrolls under the toolbar."
        initialValue={LONG_HTML}>
        {(field) => (
          <RichTextEditor
            {...field}
            label="Capped height"
            className="max-h-48"
            components={RTE_COMPONENTS}
          />
        )}
      </Demo>

      <Demo
        title="Empty"
        description="No value, showing the placeholder."
        initialValue={null}>
        {(field) => (
          <RichTextEditor
            {...field}
            label="Empty"
            placeholder="Write something…"
            components={RTE_COMPONENTS}
          />
        )}
      </Demo>
    </main>
  )
}
