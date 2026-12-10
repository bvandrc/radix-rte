/**
 * @fileoverview Whether a horizontally scrolling row should show a collapsed
 * form of its content, because the full form doesn't fit.
 */

import { useEffect, useLayoutEffect, useState } from 'react'

/** Leeway for the subpixel widths `scrollWidth` and `clientWidth` round. */
const ROUNDING_PX = 1

const getIsOverflowing = (row: HTMLElement) =>
  row.scrollWidth - row.clientWidth > ROUNDING_PX

/**
 * Whether `rowRef`'s row should collapse its content, because the full form
 * would have to scroll, kept up to date as the row resizes.
 *
 * The row's own width mustn't depend on its content (a `flex-1` row that
 * scrolls, say), or collapsing would change the width it's judged by. It tries
 * the full form again each time the row widens, and collapses again before
 * the browser paints if that still doesn't fit, so it never shows. Always
 * `false` while `isEnabled` is.
 */
export const useCollapseToFit = (
  rowRef: React.RefObject<HTMLElement | null>,
  isEnabled: boolean
) => {
  const [isCollapsed, setIsCollapsed] = useState(false)

  // Checked after every change to whether it's collapsed, so a try at the
  // full form that overflows collapses before it's painted.
  useLayoutEffect(() => {
    const row = rowRef.current
    if (!isEnabled) setIsCollapsed(false)
    else if (!isCollapsed && row && getIsOverflowing(row)) setIsCollapsed(true)
  }, [rowRef, isEnabled, isCollapsed])

  useEffect(() => {
    const row = rowRef.current
    if (!isEnabled || !row) return
    let lastWidth = row.clientWidth
    const observer = new ResizeObserver(() => {
      const didWiden = row.clientWidth > lastWidth
      lastWidth = row.clientWidth
      // The full form's width isn't known while collapsed, so widening is the
      // cue to try it again. A narrower row fits it no better.
      if (didWiden) setIsCollapsed(false)
      else if (getIsOverflowing(row)) setIsCollapsed(true)
    })
    observer.observe(row)
    return () => observer.disconnect()
  }, [rowRef, isEnabled])

  return isEnabled && isCollapsed
}
