/** @fileoverview HTML the playground's editors start with, one feature after another. */

const CHECKLISTS = `
<p>A checklist for each thing a checked item can do. Each list's menu changes it.</p>
<ul data-type="taskList">
  <li data-type="taskItem" data-checked="true"><p>Struck through once checked (the default)</p></li>
  <li data-type="taskItem" data-checked="false"><p>Not done yet</p>
    <ul data-type="taskList" data-when-checked="keep">
      <li data-type="taskItem" data-checked="true"><p>A nested list that keeps checked items as they are</p></li>
    </ul>
  </li>
</ul>
<ul data-type="taskList" data-when-checked="keep">
  <li data-type="taskItem" data-checked="true"><p>Kept as is once checked</p></li>
  <li data-type="taskItem" data-checked="false"><p>Not done yet</p></li>
</ul>
<ul data-type="taskList" data-when-checked="delete">
  <li data-type="taskItem" data-checked="false"><p>Check me to delete me</p></li>
  <li data-type="taskItem" data-checked="false"><p>Me too</p></li>
</ul>`

const TABLE = `
<table>
  <tbody>
    <tr><th><p>Feature</p></th><th><p>Toolbar</p></th><th><p>Notes</p></th></tr>
    <tr><td><p>Tables</p></td><td><p>Table menu</p></td><td><p>Select cells to cut, copy, or delete rows and columns.</p></td></tr>
    <tr><td><p>Checklists</p></td><td><p>Checklist menu</p></td><td><p>Strike, keep, or delete checked items.</p></td></tr>
  </tbody>
</table>`

/** Every feature the editor has. */
export const EVERY_FEATURE_HTML = `
<p>Some <strong>bold</strong>, <em>italic</em>, and <s>struck</s> text.</p>
<ul><li><p>A bullet</p></li><li><p>Another</p></li></ul>
<ol><li><p>First</p></li><li><p>Second</p></li></ol>
<pre><code>const editor = 'rich text'</code></pre>
${CHECKLISTS}
${TABLE}`

/** Plain formatting, for an editor with its block features off. */
export const BASIC_HTML =
  '<p>Only <strong>bold</strong>, <em>italic</em>, <s>strike</s>, and lists are on here. Paste a table or a checklist to see it dropped.</p>'

/** Enough paragraphs to overflow a capped field. */
export const LONG_HTML = Array.from(
  { length: 12 },
  (_, i) => `<p>Paragraph ${i + 1} of a note long enough to scroll.</p>`
).join('')
