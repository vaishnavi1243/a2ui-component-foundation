import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BASIC_RENDERER_ENTRIES } from './basicCatalog';
import pinned from '../../tests/fixtures/a2ui-analytics-catalog.v1.json';
import {
  A2uiSurface,
  RENDERER_KINDS,
  RENDERER_LOADERS,
  RENDERER_NAMES,
  RendererKind,
  buildCatalog,
  createProcessor,
  lazyRenderers,
  rendererNamesOfKind,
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

const FOLDERS: Record<RendererKind, string> = {
  [RendererKind.Core]: 'core',
  [RendererKind.Analytics]: 'analytics',
  [RendererKind.Extension]: 'extensions',
};

describe('the renderer registry', () => {
  it('keeps the protocol components apart from the analytics ones and the third-party embeds', () => {
    expect(rendererNamesOfKind(RendererKind.Core)).toEqual(['Column', 'Text']);
    expect(rendererNamesOfKind(RendererKind.Extension)).toEqual(['VegaLiteChart', 'FlourishChart']);
    expect(rendererNamesOfKind(RendererKind.Analytics)).toHaveLength(RENDERER_NAMES.length - 4);
  });

  it('has a module in the folder of its kind for every component, and none in the wrong place', () => {
    for (const kind of Object.values(RendererKind)) {
      const files = readdirSync(join(__dirname, 'renderers', FOLDERS[kind]))
        .filter((file) => file.endsWith('.tsx'))
        .map((file) => file.replace('.tsx', ''));
      const expected = [
        ...rendererNamesOfKind(kind),
        ...Object.entries(BASIC_RENDERER_ENTRIES)
          .filter(([, entry]) => entry.kind === kind)
          .map(([name]) => name),
      ];
      expect(files.sort()).toEqual(expected.sort());
    }
    expect(Object.keys(RENDERER_KINDS).sort()).toEqual([...RENDERER_NAMES].sort());
  });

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
