/**
 * @fileoverview Whether a row has the width to fit something more beside what
 * it always shows.
 */

import { useLayoutEffect, useState } from 'react'

/** A computed padding, as a number of pixels; `0` where it reads as none. */
const toPx = (padding: string) => Number.parseFloat(padding) || 0

/**
 * Whether `extra` fits in `row` beside `content` without `row` having to
 * scroll, kept current as any of the three resizes.
 *
 * `extra` is measured whether it's shown or not, so hide it in a way that
 * keeps its width -- out of the flow and invisible -- rather than
 * `display: none`. `false` until all three have mounted.
 */
export const useHasRoomFor = ({
  row,
  content,
  extra,
}: {
  row: HTMLElement | null
  content: HTMLElement | null
  extra: HTMLElement | null
}) => {
  const [hasRoom, setHasRoom] = useState(false)

  // A layout effect, so the first measurement lands before the first paint
  // rather than `extra` blinking in or out after it.
  useLayoutEffect(() => {
    if (!(row && content && extra)) return
    const measure = () => {
      const { paddingLeft, paddingRight } = getComputedStyle(row)
      const available = row.clientWidth - toPx(paddingLeft) - toPx(paddingRight)
      // Layout widths rather than `getBoundingClientRect`'s, which a transform
      // scales -- a dialog's zoom-in animation, say -- with no resize to
      // remeasure once it ends.
      setHasRoom(content.offsetWidth + extra.offsetWidth <= available)
    }
    measure()
    const observer = new ResizeObserver(measure)
    for (const element of [row, content, extra]) observer.observe(element)
    return () => observer.disconnect()
  }, [row, content, extra])

  return hasRoom
}
