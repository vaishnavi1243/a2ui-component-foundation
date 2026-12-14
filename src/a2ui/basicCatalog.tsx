import { createComponentImplementation, type ReactCatalogComponent } from '@a2ui/react';
import { Catalog } from '@a2ui/web_core';
import { BASIC_FUNCTIONS, basicCatalog } from '@a2ui/web_core/catalogs/basic/v1';
import {
  CatalogueMismatch,
  CatalogueMismatchError,
  PROTOCOL_VERSION,
  assertCatalogueDocument,
  type CatalogueDocument,
  type RendererTable,
} from './buildCatalog';
import {
  RENDERERS,
  RENDERER_KINDS,
  RendererKind,
  lazyRenderers,
  type RendererEntry,
} from './registry';

/**
 * The official A2UI Basic Catalog (v1.0): the 18 standard components every A2UI client is expected to draw. Their
 * definitions come from the SDK (`@a2ui/web_core`); the React renderers are this package's, in `renderers/core`.
 */
export const BASIC_COMPONENT_NAMES: readonly string[] = [
  'Text',
  'Image',
  'Icon',
  'Video',
  'AudioPlayer',
  'Row',
  'Column',
  'List',
  'Card',
  'Tabs',
  'Modal',
  'Divider',
  'Button',
  'TextField',
  'CheckBox',
  'ChoicePicker',
  'Slider',
  'DateTimeInput',
];

/**
 * The Basic Catalog components that have no counterpart in an analytics catalogue document, with their loaders.
 * (Column and Text are in `RENDERER_ENTRIES`, because analytics catalogues list them too.) Kept apart from
 * `RENDERER_ENTRIES` on purpose: `buildCatalog` demands that a document lists exactly the components of that table,
 * so adding these there would break every analytics catalogue that does not list them.
 */
export const BASIC_RENDERER_ENTRIES: Readonly<Record<string, RendererEntry>> = {
  Image: { kind: RendererKind.Core, load: () => import('./renderers/core/Image') },
  Icon: { kind: RendererKind.Core, load: () => import('./renderers/core/Icon') },
  Video: { kind: RendererKind.Core, load: () => import('./renderers/core/Video') },
  AudioPlayer: { kind: RendererKind.Core, load: () => import('./renderers/core/AudioPlayer') },
  Row: { kind: RendererKind.Core, load: () => import('./renderers/core/Row') },
  List: { kind: RendererKind.Core, load: () => import('./renderers/core/List') },
  Card: { kind: RendererKind.Core, load: () => import('./renderers/core/Card') },
  Tabs: { kind: RendererKind.Core, load: () => import('./renderers/core/Tabs') },
  Modal: { kind: RendererKind.Core, load: () => import('./renderers/core/Modal') },
  Divider: { kind: RendererKind.Core, load: () => import('./renderers/core/Divider') },
  Button: { kind: RendererKind.Core, load: () => import('./renderers/core/Button') },
  TextField: { kind: RendererKind.Core, load: () => import('./renderers/core/TextField') },
  CheckBox: { kind: RendererKind.Core, load: () => import('./renderers/core/CheckBox') },
  ChoicePicker: { kind: RendererKind.Core, load: () => import('./renderers/core/ChoicePicker') },
  Slider: { kind: RendererKind.Core, load: () => import('./renderers/core/Slider') },
  DateTimeInput: {
    kind: RendererKind.Core,
    load: () => import('./renderers/core/DateTimeInput'),
  },
};

/** The renderers of the Basic Catalog components that are not in `RENDERERS`, wrapped to load on demand. */
export const BASIC_RENDERERS: RendererTable = lazyRenderers(
  Object.fromEntries(
    Object.entries(BASIC_RENDERER_ENTRIES).map(([name, entry]) => [name, entry.load]),
  ),
);

/** The kind of any component the foundation can draw: its own table first, then the Basic Catalog's. */
export const kindOfComponent = (name: string): RendererKind | undefined =>
  RENDERER_KINDS[name] ?? BASIC_RENDERER_ENTRIES[name]?.kind;

/** The JSON schema of each official Basic Catalog component, as the specification publishes it (for docs and tools). */
export const basicComponentSchemas = (): Readonly<Record<string, unknown>> => {
  const { components } = basicCatalog.toJson();
  return typeof components === 'object' && components !== null ? { ...components } : {};
};

/** Every renderer the foundation has: the analytics catalogue's and the Basic Catalog's (Column and Text are shared). */
export const ALL_RENDERERS: RendererTable = { ...RENDERERS, ...BASIC_RENDERERS };

const OFFICIAL_NAMES: ReadonlySet<string> = new Set(BASIC_COMPONENT_NAMES);

const implement = (name: string, renderers: RendererTable): ReactCatalogComponent => {
  const definition = basicCatalog.components.get(name);
  const render = renderers[name];
  if (!definition || !render) {
    throw new CatalogueMismatchError(CatalogueMismatch.MissingRenderer, [
      `component ${name} has no ${definition ? 'renderer' : 'official definition'}`,
    ]);
  }
  return createComponentImplementation(
    { name: definition.name, schema: definition.schema },
    render,
  );
};

/**
 * The official Basic Catalog on its own: the 18 standard components under the catalogue id the specification gives
 * it, with the Basic Catalog's functions (validation checks, formatting).
 */
export const buildBasicCatalog = (
  renderers: RendererTable = ALL_RENDERERS,
): Catalog<ReactCatalogComponent> =>
  new Catalog<ReactCatalogComponent>(
    basicCatalog.id,
    PROTOCOL_VERSION,
    BASIC_COMPONENT_NAMES.map((name) => implement(name, renderers)),
    BASIC_FUNCTIONS,
  );

/**
 * The Basic Catalog and a catalogue document's own components in one catalogue (under the document's id): the 18
 * official components take their definitions from the SDK (a superset of the analytics catalogue's Column and Text, so
 * messages written for that catalogue still validate), and every other component in the document keeps its own
 * definition from the document. As with `buildCatalog`, the document and the renderers must agree on the custom
 * components.
 *
 * @throws CatalogueMismatchError when the document is not a catalogue, speaks another protocol version, defines a
 *   custom component with no renderer, or `renderers` holds a custom renderer the document does not define.
 */
export const buildFoundationCatalog = (
  document: CatalogueDocument,
  renderers: RendererTable = ALL_RENDERERS,
): Catalog<ReactCatalogComponent> => {
  assertCatalogueDocument(document);
  const definitions = Catalog.fromJson(document, PROTOCOL_VERSION);
  const custom = [...definitions.components.values()].filter(
    ({ name }) => !OFFICIAL_NAMES.has(name),
  );
  const unrendered = custom.filter(({ name }) => !(name in renderers));
  if (unrendered.length > 0) {
    throw new CatalogueMismatchError(
      CatalogueMismatch.MissingRenderer,
      unrendered.map(({ name }) => `component ${name} has no renderer`),
    );
  }
  const defined = new Set(custom.map(({ name }) => name));
  const undefinedHere = Object.keys(renderers).filter(
    (name) => !OFFICIAL_NAMES.has(name) && !defined.has(name),
  );
  if (undefinedHere.length > 0) {
    throw new CatalogueMismatchError(
      CatalogueMismatch.MissingDefinition,
      undefinedHere.map((name) => `component ${name} is missing`),
    );
  }
  const implementations = [
    ...BASIC_COMPONENT_NAMES.map((name) => implement(name, renderers)),
    ...custom.map((definition) =>
      createComponentImplementation(definition, renderers[definition.name] as never),
    ),
  ];
  return new Catalog<ReactCatalogComponent>(
    document.catalogId,
    PROTOCOL_VERSION,
    implementations,
    BASIC_FUNCTIONS,
  );
};
