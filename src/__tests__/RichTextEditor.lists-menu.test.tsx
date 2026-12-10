import { act, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { findChildren, type TiptapEditorHTMLElement } from '@tiptap/core'

// The `dev-shared/` host stylesheet, compiled, so the toolbar's buttons take
// up the room they do in an app, for the case that measures it.
import '@dev-shared/styles.css'

import { SELECTORS } from '@/test-support/selectors'
import { renderEditor } from './__helpers__'

const { BULLET_LIST_BTN, NUMBERED_LIST_BTN, CHECKLIST, LISTS } = SELECTORS

const ITEM_TEXT = {
  OUTER: 'Pack',
  INNER: 'Socks',
} as const

const BULLET_LIST_HTML = `<ul><li><p>${ITEM_TEXT.OUTER}</p></li></ul>`

/** Opens the toolbar's lists menu, returning it once visible. */
const openListsMenu = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(screen.getByTestId(LISTS.MENU_BTN))
  return screen.findByTestId(LISTS.MENU)
}

/** Focuses the editor with the caret at the end of the paragraph reading `text`. */
const placeCaret = async (
  user: ReturnType<typeof userEvent.setup>,
  text: string
) => {
  const editorElement = document.querySelector<TiptapEditorHTMLElement>(
    '[contenteditable="true"]'
  )
  const editor = editorElement?.editor
  if (!(editorElement && editor)) throw new Error('editor never rendered')
  // The first click only focuses the editor, which keeps its own caret. Then
  // through Tiptap rather than a second click, which would land wherever the
  // toolbar, still sliding open, had pushed the text.
  await user.click(editorElement)
  const [{ pos, node }] = findChildren(
    editor.state.doc,
    (child) => child.type.name === 'paragraph' && child.textContent === text
  )
  act(() => {
    editor.commands.setTextSelection(pos + node.nodeSize - 1)
  })
}

/** Puts the caret in the paragraph reading `text`, then runs one of the lists menu's items. */
const clickListsMenuItem = async (
  user: ReturnType<typeof userEvent.setup>,
  text: string,
  item: string
) => {
  await placeCaret(user, text)
  await openListsMenu(user)
  await user.click(await screen.findByTestId(item))
}

describe('RichTextEditor', () => {
  describe('Lists menu', () => {
    it('stands in for the list buttons when the toolbar puts lists in a menu', () => {
      renderEditor({ toolbar: { lists: 'menu' } })

      expect(screen.getByTestId(LISTS.MENU_BTN)).toBeInTheDocument()
      for (const testId of [
        BULLET_LIST_BTN,
        NUMBERED_LIST_BTN,
        CHECKLIST.TOGGLE_BTN,
      ]) {
        expect(screen.queryByTestId(testId), testId).not.toBeInTheDocument()
      }
    })

    it('leaves the only list that is on a button of its own', () => {
      renderEditor({
        toolbar: { lists: 'menu' },
        features: { orderedList: false, checklist: false },
      })

      expect(screen.getByTestId(BULLET_LIST_BTN)).toBeInTheDocument()
      expect(screen.queryByTestId(LISTS.MENU_BTN)).not.toBeInTheDocument()
    })

    it('starts the chosen list', async () => {
      const user = userEvent.setup()
      const { editor } = renderEditor({
        toolbar: { lists: 'menu' },
        value: `<p>${ITEM_TEXT.OUTER}</p>`,
      })

      await clickListsMenuItem(user, ITEM_TEXT.OUTER, LISTS.NUMBERED)

      expect(editor.querySelector('ol')).toHaveTextContent(ITEM_TEXT.OUTER)
    })

    it('turns the list the cursor is in into the chosen one', async () => {
      const user = userEvent.setup()
      const { editor } = renderEditor({
        toolbar: { lists: 'menu' },
        value: BULLET_LIST_HTML,
      })

      await clickListsMenuItem(user, ITEM_TEXT.OUTER, LISTS.CHECKLIST)

      expect(editor.querySelector(CHECKLIST.LIST)).toHaveTextContent(
        ITEM_TEXT.OUTER
      )
      expect(editor.querySelector('ul:not([data-type])')).toBeNull()
    })

    it('leaves the list as it is when its own kind is picked again', async () => {
      const user = userEvent.setup()
      const { editor } = renderEditor({
        toolbar: { lists: 'menu' },
        value: BULLET_LIST_HTML,
      })

      await clickListsMenuItem(user, ITEM_TEXT.OUTER, LISTS.BULLET)

      expect(editor.querySelector('ul')).toHaveTextContent(ITEM_TEXT.OUTER)
    })

    it('takes the text out of the list the cursor is in', async () => {
      const user = userEvent.setup()
      const { editor } = renderEditor({
        toolbar: { lists: 'menu' },
        value: BULLET_LIST_HTML,
      })

      await clickListsMenuItem(user, ITEM_TEXT.OUTER, LISTS.REMOVE)

      expect(editor.querySelector('ul')).toBeNull()
      expect(editor).toHaveTextContent(ITEM_TEXT.OUTER)
    })

    it('marks the innermost list the cursor is in', async () => {
      const user = userEvent.setup()
      renderEditor({
        toolbar: { lists: 'menu' },
        value: `<ul><li><p>${ITEM_TEXT.OUTER}</p><ol><li><p>${ITEM_TEXT.INNER}</p></li></ol></li></ul>`,
      })

      await placeCaret(user, ITEM_TEXT.INNER)
      await openListsMenu(user)

      expect(screen.getByTestId(LISTS.NUMBERED)).toHaveAttribute(
        'aria-checked',
        'true'
      )
      expect(screen.getByTestId(LISTS.BULLET)).toHaveAttribute(
        'aria-checked',
        'false'
      )
    })

    it("sets what checking an item does from inside a checklist, as the checklist's own menu does", async () => {
      const user = userEvent.setup()
      const { onChange } = renderEditor({
        toolbar: { lists: 'menu' },
        value: `<ul data-type="taskList"><li data-type="taskItem" data-checked="false"><p>${ITEM_TEXT.OUTER}</p></li></ul>`,
      })

      await clickListsMenuItem(user, ITEM_TEXT.OUTER, CHECKLIST.KEEP_CHECKED)

      expect(onChange).toHaveBeenLastCalledWith(
        expect.stringContaining('data-when-checked="keep"')
      )
    })

    it('puts the lists in a menu only while the toolbar is too narrow for every button', async () => {
      const WIDTH = {
        NARROW: '250px',
        WIDE: '1000px',
      } as const
      const Frame = ({ children }: { children: React.ReactNode }) => (
        <div data-testid="frame" style={{ width: WIDTH.NARROW }}>
          {children}
        </div>
      )
      renderEditor({ toolbar: { lists: 'auto' } }, { wrapper: Frame })
      const frame = screen.getByTestId('frame')
      expect(screen.getByTestId(LISTS.MENU_BTN)).toBeInTheDocument()

      frame.style.width = WIDTH.WIDE
      await waitFor(() =>
        expect(screen.getByTestId(BULLET_LIST_BTN)).toBeInTheDocument()
      )
      expect(screen.queryByTestId(LISTS.MENU_BTN)).not.toBeInTheDocument()

      frame.style.width = WIDTH.NARROW
      await waitFor(() =>
        expect(screen.getByTestId(LISTS.MENU_BTN)).toBeInTheDocument()
      )
    })
  })
})
