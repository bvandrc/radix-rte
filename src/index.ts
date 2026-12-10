// biome-ignore-all lint/performance/noBarrelFile: a package entry point is a
// barrel by definition -- it is what `exports` resolves to.

/** @fileoverview The rich text editor's public surface. */

export type {
  RteConfirmDialogProps,
  RteConfirmRequest,
} from './hooks/useConfirmDialog'
export type {
  RteBaseComponents,
  RteFullscreenComponents,
} from './lib/components'
export type { RteFeature, RteFeaturesArg as RteFeatures } from './lib/features'
export {
  ENTER_FULLSCREEN_BTN_PROPS,
  EXIT_FULLSCREEN_BTN_PROPS,
} from './lib/fullscreen-button'
export {
  RichTextEditor,
  type RichTextEditorProps,
} from './RichTextEditor'
// Only its props type: `RichTextEditor` already renders this variant, and
// imports both, so the component on its own would save a host nothing.
export type { RteFullscreenAllowedProps } from './RteFullscreenAllowed'
// For a host that never wants full screen: unlike `RichTextEditor`, it doesn't
// import the full-screen variant, so that code is tree-shaken out.
export { RteNoFullscreen, type RteNoFullscreenProps } from './RteNoFullscreen'
export type { RteToolbarOptions } from './toolbar/Toolbar'
