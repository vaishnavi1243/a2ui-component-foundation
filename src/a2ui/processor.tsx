import { A2uiSurface, type ReactCatalogComponent } from '@a2ui/react';
import {
  MessageProcessor,
  SpecVersion,
  STRICT_VALIDATION,
  type ActionListener,
  type Catalog,
  type SurfaceModel,
} from '@a2ui/web_core';

export type A2uiProcessor = MessageProcessor<ReactCatalogComponent>;
export type A2uiSurfaceModel = SurfaceModel<ReactCatalogComponent>;

/** Messages the client accepts: surfaces are created, updated and deleted; nothing here sends functions. */
const ALLOWED_MESSAGES = ['createSurface', 'updateComponents', 'updateDataModel', 'deleteSurface'];

/**
 * A processor that accepts only A2UI v1.0 messages for `catalog`, with the strict preset (unknown components, a
 * missing root, cycles and version mismatches throw). The producer should validate the same messages first;
 * this is the second line of defence. `onAction` receives what the user triggered on the surface (the A2UI
 * renderer-to-agent `action`); the caller decides what to do with it.
 */
export const createProcessor = (
  catalog: Catalog<ReactCatalogComponent>,
  onAction?: ActionListener,
): A2uiProcessor =>
  new MessageProcessor<ReactCatalogComponent>([catalog], onAction, {
    version: SpecVersion.V1_0,
    validationConfig: {
      ...STRICT_VALIDATION,
      targetVersion: '1.0',
      allowedMessages: ALLOWED_MESSAGES,
    },
  });

export { A2uiSurface };
