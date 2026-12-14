// The A2UI v1.0 bridge: renderers for the closed component catalogue, `buildCatalog` to join them to a catalogue
// document, and a strict message processor. A separate entry point (`a2ui-component-foundation/a2ui`) so that
// projects using only the components and themes never load the A2UI libraries or their zod 3.
export {
  CatalogueMismatch,
  CatalogueMismatchError,
  PROTOCOL_VERSION,
  RENDERER_NAMES,
  buildCatalog,
} from './buildCatalog';
export type { CatalogueDocument, RendererTable } from './buildCatalog';
export { RENDERER_LOADERS, RENDERERS, lazyRender, lazyRenderers } from './registry';
export type { Render, RendererLoader } from './registry';
export { A2uiSurface, createProcessor } from './processor';
export type { A2uiProcessor, A2uiSurfaceModel } from './processor';
export type { ActionPayload } from '@a2ui/web_core';
export { answerAsUpdate, canUpdateInPlace } from './inPlace';
