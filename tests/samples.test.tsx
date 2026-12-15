import { render, screen, waitFor } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import pinned from './fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  BASIC_COMPONENT_NAMES,
  buildFoundationCatalog,
  createProcessor,
  type CatalogueDocument,
} from '../src/a2ui';
import { SAMPLES, surfaceMessages } from '../examples/samples';

vi.mock('vega-embed', () => ({ default: vi.fn(async () => ({ finalize: () => undefined })) }));

const DOCUMENT: CatalogueDocument = pinned;
const CATALOG = buildFoundationCatalog(DOCUMENT);
const SURFACE_ID = 'sample';
const SIZE = 400;
const SIZED = ['clientWidth', 'clientHeight'] as const;

// jsdom lays nothing out; ECharts needs a non-zero host to place a sankey.
beforeAll(() => {
  for (const name of SIZED)
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, value: SIZE });
});
afterAll(() => {
  for (const name of SIZED) Reflect.deleteProperty(HTMLElement.prototype, name);
});

describe('the playground samples', () => {
  it('cover every component of the catalogue, so none is undocumented', () => {
    const used = new Set(
      SAMPLES.flatMap((sample) => sample.components.map((component) => component.component)),
    );
    // FlourishChart has no playground sample: it embeds a published visualization from flo.uri.sh and needs a real id.
    const unsampled = new Set(['FlourishChart']);
    expect([...used].sort()).toEqual(
      [...CATALOG.components.keys()].filter((name) => !unsampled.has(name)).sort(),
    );
  });

  it('cover all 18 official Basic Catalog components', () => {
    const used = new Set(SAMPLES.map((sample) => sample.component));
    expect(BASIC_COMPONENT_NAMES.filter((name) => !used.has(name))).toEqual([]);
    expect(BASIC_COMPONENT_NAMES).toHaveLength(18);
  });

  it.each(
    SAMPLES.flatMap((sample) => [
      [sample.title, sample.components] as const,
      ...Object.entries(sample.drillDown ?? {}).map(
        ([drill, components]) => [`${sample.title}, level "${drill}"`, components] as const,
      ),
    ]),
  )('%s fits its component schema', (_title, components) => {
    for (const { id, component, ...props } of components) {
      const schema = CATALOG.components.get(component)?.schema;
      const result = schema?.safeParse(props);
      expect(
        result?.success,
        `${id} (${component}): ${JSON.stringify(result?.error?.issues)}`,
      ).toBe(true);
    }
  });

  it.each(SAMPLES.map((sample) => [sample.title, sample] as const))(
    '%s renders through the strict processor',
    async (_title, sample) => {
      const processor = createProcessor(CATALOG);
      processor.processMessages(
        surfaceMessages(CATALOG.id, SURFACE_ID, sample.components) as never,
      );
      const surface = processor.model.surfacesMap.get(SURFACE_ID);
      if (!surface) throw new Error('surface was not created');
      const { container } = render(<A2uiSurface surface={surface} />);
      await waitFor(() => expect(container.querySelector('[data-testid^="a2ui-"]')).not.toBeNull());
      expect(screen.queryByText(/could not be drawn|unknown component/i)).toBeNull();
    },
  );
});
