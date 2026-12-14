import { render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import engines from '../../tests/fixtures/a2ui-v1-engines.json';
import pinned from '../../tests/fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  RENDERER_NAMES,
  buildCatalog,
  createProcessor,
  type CatalogueDocument,
} from './index';

const PINNED_CATALOGUE: CatalogueDocument = pinned;
const CATALOG = buildCatalog(PINNED_CATALOGUE);
import { RENDERER_COMPONENT_NAMES } from './rendererNames';

const embed = vi.hoisted(() => vi.fn());
vi.mock('vega-embed', () => ({ default: embed }));

const surfaceOf = (messages: unknown) => {
  const processor = createProcessor(CATALOG);
  processor.processMessages(structuredClone(messages) as never);
  const [first] = [...processor.model.surfacesMap.values()];
  if (!first) throw new Error('surface was not created');
  return first;
};

describe('the visualization-engine components in the analytics catalogue', () => {
  it('are defined by the pinned catalogue document and bound to ARKA renderers, both ways', () => {
    const names = Object.keys(PINNED_CATALOGUE.components as object);
    expect(names).toEqual(expect.arrayContaining(['VegaLiteChart', 'FlourishChart']));
    expect([...names].sort()).toEqual([...RENDERER_COMPONENT_NAMES].sort());
    expect([...RENDERER_NAMES].sort()).toEqual([...names].sort());
  });

  it('refuse a catalogue document missing a renderer-backed component, and one with a component that has no renderer', () => {
    const components = { ...(PINNED_CATALOGUE.components as Record<string, unknown>) };
    delete components.FlourishChart;
    expect(() => buildCatalog({ ...PINNED_CATALOGUE, components })).toThrow(
      /component FlourishChart is missing/,
    );
    const extra = {
      ...(PINNED_CATALOGUE.components as Record<string, unknown>),
      Mystery: { type: 'object' },
    };
    expect(() => buildCatalog({ ...PINNED_CATALOGUE, components: extra })).toThrow(
      /component Mystery has no renderer/,
    );
  });

  it('derive their schemas from the catalogue JSON and reject unsafe or invalid properties', () => {
    const catalog = buildCatalog(PINNED_CATALOGUE);
    const vega = catalog.components.get('VegaLiteChart')?.schema;
    const flourish = catalog.components.get('FlourishChart')?.schema;
    const encoding = {
      x: { field: 'a', type: 'nominal' },
      y: { field: 'b', type: 'quantitative' },
    };
    const ok = { title: 't', unit: 'u', mark: 'bar', encoding, data: [] };
    expect(vega?.safeParse(ok).success).toBe(true);
    for (const bad of [
      { ...ok, mark: 'text' },
      { ...ok, url: 'https://example.com/x.json' },
      { ...ok, spec: { data: { url: 'https://example.com' } } },
      { ...ok, encoding: { ...encoding, x: { field: 'datum.a', type: 'nominal' } } },
    ]) {
      expect(vega?.safeParse(bad).success).toBe(false);
    }
    const flo = { title: 't', visualizationId: '1234567', template: 'sankey' };
    expect(flourish?.safeParse(flo).success).toBe(true);
    for (const bad of [
      { ...flo, visualizationId: 'https://public.flourish.studio/visualisation/1/' },
      { ...flo, template: 'script' },
      { ...flo, src: 'https://example.com' },
    ]) {
      expect(flourish?.safeParse(bad).success).toBe(false);
    }
  });

  it('render the Revenue by Business Unit chart through the official renderer from the data model, not from the renderer', async () => {
    embed.mockResolvedValue({ finalize: vi.fn() });
    render(<A2uiSurface surface={surfaceOf(engines.vega_lite_bar)} />);
    await waitFor(() => expect(embed).toHaveBeenCalled());
    const [, spec] = embed.mock.calls[0] ?? [];
    expect(
      spec.data.values.map((row: Record<string, string>) => [row.businessUnit, row.revenue]),
    ).toEqual([
      ['BU-01', '1420.245'],
      ['BU-02', '2475.705'],
      ['BU-03', '1903.656'],
    ]);
    expect(screen.getByTestId('a2ui-vl-values')).toHaveTextContent('2475.705');
  });

  it('embed a published Flourish visualization by its id through the official renderer', async () => {
    render(<A2uiSurface surface={surfaceOf(engines.flourish_sankey)} />);
    expect(await screen.findByTestId('a2ui-flow-frame')).toHaveAttribute(
      'src',
      'https://flo.uri.sh/visualisation/1234567/embed',
    );
    expect(screen.getByTestId('a2ui-flow-credit')).toBeInTheDocument();
  });
});
