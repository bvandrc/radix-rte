// The `dev-shared/` host stylesheet, compiled, so the host's theme and the editor's
// own colors take effect, as they do in an app.
import '@dev-shared/styles.css'

import { renderEditor } from './__helpers__'

/** One of each kind of text the editor renders whose color the typography plugin sets. */
const CONTENT_HTML = `
<p>Body with <strong>bold</strong>, <a href="https://example.com">a link</a>, and <code>inline code</code>.</p>
<ul><li><p>Bullet</p></li></ul>
<ol><li><p>Numbered</p></li></ol>
<pre><code>code block</code></pre>`

/** Each element, the property checked, and the theme color it should take. */
const CASES = [
  { selector: 'p', property: 'color', themeColor: 'foreground' },
  { selector: 'strong', property: 'color', themeColor: 'foreground' },
  { selector: 'a', property: 'color', themeColor: 'foreground' },
  { selector: 'p > code', property: 'color', themeColor: 'foreground' },
  { selector: 'pre', property: 'background-color', themeColor: 'secondary' },
  { selector: 'pre > code', property: 'color', themeColor: 'foreground' },
  // The bullet and the number themselves.
  {
    selector: 'ul > li',
    property: 'color',
    themeColor: 'muted-foreground',
    pseudo: '::marker',
  },
  {
    selector: 'ol > li',
    property: 'color',
    themeColor: 'muted-foreground',
    pseudo: '::marker',
  },
] as const

/** What one of the editor's `--color-radix-rte-*` theme colors computes to now. */
const getThemeColor = (name: string) => {
  const probe = document.createElement('span')
  probe.style.color = `var(--color-radix-rte-${name})`
  document.body.append(probe)
  const color = getComputedStyle(probe).color
  probe.remove()
  return color
}

describe('RichTextEditor', () => {
  it("colors its text from the host's theme, in light mode and dark", () => {
    onTestFinished(() => document.documentElement.classList.remove('dark'))
    const { editor } = renderEditor({ value: CONTENT_HTML })

    for (const isDark of [false, true]) {
      // The `dev-shared/` theme, like shadcn's, switches on this class.
      document.documentElement.classList.toggle('dark', isDark)

      for (const { selector, property, themeColor, ...rest } of CASES) {
        const element = editor.querySelector(selector)
        if (!element) throw new Error(`no ${selector} in the editor`)
        const pseudo = 'pseudo' in rest ? rest.pseudo : null

        expect(
          getComputedStyle(element, pseudo).getPropertyValue(property),
          `${selector}${pseudo ?? ''} ${property}, ${isDark ? 'dark' : 'light'}`
        ).toBe(getThemeColor(themeColor))
      }
    }
  })
})
