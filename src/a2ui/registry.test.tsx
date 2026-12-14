import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import pinned from '../../tests/fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  RENDERER_LOADERS,
  RENDERER_NAMES,
  buildCatalog,
  createProcessor,
  lazyRenderers,
  type CatalogueDocument,
  type RendererLoader,
} from './index';

const DOCUMENT: CatalogueDocument = pinned;

const mount = (loaders: Record<string, RendererLoader>, components: object[]) => {
  const processor = createProcessor(buildCatalog(DOCUMENT, lazyRenderers(loaders)));
  processor.processMessages([
    {
      version: '1.0',
      createSurface: {
        surfaceId: 's',
        catalogId: DOCUMENT.catalogId,
        sendDataModel: false,
        dataModel: {},
        components,
      },
    },
  ] as never);
  const surface = processor.model.surfacesMap.get('s');
  if (!surface) throw new Error('surface was not created');
  render(<A2uiSurface surface={surface} />);
};

describe('the renderer registry', () => {
  it('has one loader for every component name, and no other', () => {
    expect(Object.keys(RENDERER_LOADERS).sort()).toEqual([...RENDERER_NAMES].sort());
  });

  it('loads a component module only when a surface contains that component', async () => {
    const calls: string[] = [];
    const counting = Object.fromEntries(
      Object.entries(RENDERER_LOADERS).map(([name, load]) => [
        name,
        (() => {
          calls.push(name);
          return load();
        }) as RendererLoader,
      ]),
    );
    mount(counting, [{ id: 'root', component: 'Text', text: 'Hello' }]);
    expect(await screen.findByText('Hello')).toBeInTheDocument();
    expect(calls).toEqual(['Text']);
  });

  it('lets a project register its own component loader next to the built-in ones', async () => {
    const own = vi.fn<RendererLoader>(async () => ({ render: () => <p>custom text</p> }));
    mount({ ...RENDERER_LOADERS, Text: own }, [{ id: 'root', component: 'Text', text: 'ignored' }]);
    expect(await screen.findByText('custom text')).toBeInTheDocument();
    expect(own).toHaveBeenCalledTimes(1);
  });

  it('shows a notice in place of a component whose module fails to load, and keeps the rest', async () => {
    const failing: RendererLoader = () => Promise.reject(new Error('chunk gone'));
    mount({ ...RENDERER_LOADERS, Notice: failing }, [
      { id: 'root', component: 'Column', children: ['broken', 'fine'] },
      { id: 'broken', component: 'Notice', tone: 'INFO', text: 'never shown' },
      { id: 'fine', component: 'Text', text: 'still here' },
    ]);
    expect(await screen.findByText('still here')).toBeInTheDocument();
    expect(await screen.findByText('This component could not be loaded.')).toBeInTheDocument();
    expect(screen.queryByText('never shown')).toBeNull();
  });
});
