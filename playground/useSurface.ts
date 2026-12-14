import { useMemo } from 'react';
import {
  buildFoundationCatalog,
  createProcessor,
  type A2uiSurfaceModel,
  type CatalogueDocument,
} from '../src/a2ui';
import pinned from '../tests/fixtures/a2ui-analytics-catalog.v1.json';
import { surfaceMessages, type A2uiComponentJson } from '../examples/samples';

// The playground's demo catalogue document: ARKA's published `arka` catalogue, copied as a test fixture. The library
// itself ships no document; a real project passes the document its own catalogue service published.
export const DOCUMENT: CatalogueDocument = pinned;
export const CATALOG = buildFoundationCatalog(DOCUMENT);
const SURFACE_ID = 'playground';

export interface SurfaceResult {
  surface: A2uiSurfaceModel | null;
  actions: string[];
  error: string | null;
}

/** Builds a surface from components JSON text; any parse, schema or strictness error comes back as text, never thrown. */
export const useSurface = (text: string, onAction: (summary: string) => void): SurfaceResult =>
  useMemo(() => {
    try {
      const components = JSON.parse(text) as A2uiComponentJson[];
      const processor = createProcessor(CATALOG, (action) => onAction(JSON.stringify(action)));
      processor.processMessages(surfaceMessages(CATALOG.id, SURFACE_ID, components) as never);
      return {
        surface: processor.model.surfacesMap.get(SURFACE_ID) ?? null,
        actions: [],
        error: null,
      };
    } catch (error) {
      return {
        surface: null,
        actions: [],
        error: error instanceof Error ? `${error.name}: ${error.message}` : String(error),
      };
    }
  }, [text, onAction]);
