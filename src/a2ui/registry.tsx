/**
 * The renderer registry: one loader per component name, each pointing at that component's own module. A renderer
 * (and the display part it wraps) is only downloaded when a surface first contains that component, so a project that
 * shows a KPI card and a bar chart never loads the Sankey, story or Vega code.
 *
 * `RENDERER_ENTRIES` records each component's kind and loader. `RENDERER_LOADERS` is the table to extend: add a name with your own loader and pass `lazyRenderers(loaders)` to
 * `buildCatalog`. `RENDERERS` is the built-in table already wrapped for it.
 */
import {
  Component,
  lazy,
  Suspense,
  type ComponentType,
  type ErrorInfo,
  type ReactNode,
} from 'react';
import { Alert, AlertTone } from '../primitives';
import { RENDERER_COMPONENT_NAMES } from './rendererNames';
import type { Render } from './renderers/shared';

export type { Render } from './renderers/shared';

/** Loads one component's renderer module. */
export type RendererLoader = () => Promise<{ render: Render }>;

type RenderArgs = Parameters<Render>[0];

/**
 * Where a component comes from, so docs, tools and consumers can tell them apart:
 * - `core`: the protocol's own layout and text components (Column, Text);
 * - `analytics`: the closed set of analytics components built on this package's display parts;
 * - `extension`: components that wrap a third-party engine (Vega-Lite, Flourish).
 */
export enum RendererKind {
  Core = 'core',
  Analytics = 'analytics',
  Extension = 'extension',
}

export interface RendererEntry {
  kind: RendererKind;
  load: RendererLoader;
}

/** The built-in renderers, by component name: each module is in the folder of its kind. */
export const RENDERER_ENTRIES: Readonly<Record<string, RendererEntry>> = {
  Column: { kind: RendererKind.Core, load: () => import('./renderers/core/Column') },
  Text: { kind: RendererKind.Core, load: () => import('./renderers/core/Text') },
  Notice: { kind: RendererKind.Analytics, load: () => import('./renderers/analytics/Notice') },
  KpiCard: { kind: RendererKind.Analytics, load: () => import('./renderers/analytics/KpiCard') },
  FollowUpButton: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/FollowUpButton'),
  },
  DataTable: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/DataTable'),
  },
  BarChart: { kind: RendererKind.Analytics, load: () => import('./renderers/analytics/BarChart') },
  LineChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/LineChart'),
  },
  DonutChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/DonutChart'),
  },
  WaterfallChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/WaterfallChart'),
  },
  TreemapChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/TreemapChart'),
  },
  ScatterChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/ScatterChart'),
  },
  HeatmapChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/HeatmapChart'),
  },
  StackedBarChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/StackedBarChart'),
  },
  GaugeChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/GaugeChart'),
  },
  VegaLiteChart: {
    kind: RendererKind.Extension,
    load: () => import('./renderers/extensions/VegaLiteChart'),
  },
  FlourishChart: {
    kind: RendererKind.Extension,
    load: () => import('./renderers/extensions/FlourishChart'),
  },
  StoryDeck: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/StoryDeck'),
  },
  StoryStep: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/StoryStep'),
  },
  BulletChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/BulletChart'),
  },
  RadarChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/RadarChart'),
  },
  PictogramChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/PictogramChart'),
  },
  BubbleChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/BubbleChart'),
  },
  SankeyChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/SankeyChart'),
  },
  BumpChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/BumpChart'),
  },
  OrgChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/OrgChart'),
  },
  SunburstChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/SunburstChart'),
  },
  BarRaceChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/BarRaceChart'),
  },
  YouDrawItChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/YouDrawItChart'),
  },
  PackedBubbleChart: {
    kind: RendererKind.Analytics,
    load: () => import('./renderers/analytics/PackedBubbleChart'),
  },
};

/** The built-in loaders alone (the table to extend with your own components). */
export const RENDERER_LOADERS: Readonly<Record<string, RendererLoader>> = Object.fromEntries(
  Object.entries(RENDERER_ENTRIES).map(([name, entry]) => [name, entry.load]),
);

/** The kind of every built-in component. */
export const RENDERER_KINDS: Readonly<Record<string, RendererKind>> = Object.fromEntries(
  Object.entries(RENDERER_ENTRIES).map(([name, entry]) => [name, entry.kind]),
);

/** The built-in component names of one kind, in catalogue order. */
export const rendererNamesOfKind = (kind: RendererKind): string[] =>
  Object.keys(RENDERER_ENTRIES).filter((name) => RENDERER_KINDS[name] === kind);

const LOAD_FAILED_TEXT = 'This component could not be loaded.';

interface BoundaryState {
  failed: boolean;
}

/** Keeps one component that failed to load from taking the whole surface down with it. */
class LoadBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  override state: BoundaryState = { failed: false };

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true };
  }

  override componentDidCatch(_error: Error, _info: ErrorInfo): void {
    // The state is the report: the surface shows a notice in this component's place.
  }

  override render(): ReactNode {
    return this.state.failed ? (
      <Alert tone={AlertTone.Warning}>{LOAD_FAILED_TEXT}</Alert>
    ) : (
      this.props.children
    );
  }
}

/**
 * Wraps a loader as a render function: the module loads on first use (the surface shows nothing in that
 * component's place meanwhile), then renders as an ordinary component, so renderers may use hooks.
 */
export const lazyRender = (load: RendererLoader): Render => {
  const Loaded = lazy(async () => {
    const { render } = await load();
    return { default: render as ComponentType<RenderArgs> };
  });
  return (args: RenderArgs) => (
    <LoadBoundary>
      <Suspense fallback={null}>
        <Loaded {...args} />
      </Suspense>
    </LoadBoundary>
  );
};

/** Wraps a whole loader table for `buildCatalog`. */
export const lazyRenderers = (
  loaders: Readonly<Record<string, RendererLoader>>,
): Readonly<Record<string, Render>> =>
  Object.fromEntries(Object.entries(loaders).map(([name, load]) => [name, lazyRender(load)]));

// The loader table and the name list must agree, so a missing renderer fails at start-up, clearly, and never as a
// component that silently draws nothing.
const unlisted = Object.keys(RENDERER_LOADERS).filter(
  (name) => !RENDERER_COMPONENT_NAMES.includes(name),
);
const unloaded = RENDERER_COMPONENT_NAMES.filter((name) => !(name in RENDERER_LOADERS));
if (unlisted.length > 0 || unloaded.length > 0) {
  throw new Error(
    [
      ...unloaded.map((name) => `component ${name} has no renderer module`),
      ...unlisted.map((name) => `renderer ${name} is not in the renderer name list`),
    ].join('; '),
  );
}

/** The built-in renderers, wrapped to load on demand. */
export const RENDERERS: Readonly<Record<string, Render>> = lazyRenderers(RENDERER_LOADERS);
