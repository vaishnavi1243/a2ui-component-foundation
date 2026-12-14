/**
 * The renderer registry: one loader per component name, each pointing at that component's own module. A renderer
 * (and the display part it wraps) is only downloaded when a surface first contains that component, so a project that
 * shows a KPI card and a bar chart never loads the Sankey, story or Vega code.
 *
 * `RENDERER_LOADERS` is the table to extend: add a name with your own loader and pass `lazyRenderers(loaders)` to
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

/** The built-in renderers, by component name. */
export const RENDERER_LOADERS: Readonly<Record<string, RendererLoader>> = {
  Column: () => import('./renderers/Column'),
  Text: () => import('./renderers/Text'),
  Notice: () => import('./renderers/Notice'),
  KpiCard: () => import('./renderers/KpiCard'),
  FollowUpButton: () => import('./renderers/FollowUpButton'),
  DataTable: () => import('./renderers/DataTable'),
  BarChart: () => import('./renderers/BarChart'),
  LineChart: () => import('./renderers/LineChart'),
  DonutChart: () => import('./renderers/DonutChart'),
  WaterfallChart: () => import('./renderers/WaterfallChart'),
  TreemapChart: () => import('./renderers/TreemapChart'),
  ScatterChart: () => import('./renderers/ScatterChart'),
  HeatmapChart: () => import('./renderers/HeatmapChart'),
  StackedBarChart: () => import('./renderers/StackedBarChart'),
  GaugeChart: () => import('./renderers/GaugeChart'),
  VegaLiteChart: () => import('./renderers/VegaLiteChart'),
  FlourishChart: () => import('./renderers/FlourishChart'),
  StoryDeck: () => import('./renderers/StoryDeck'),
  StoryStep: () => import('./renderers/StoryStep'),
  BulletChart: () => import('./renderers/BulletChart'),
  RadarChart: () => import('./renderers/RadarChart'),
  PictogramChart: () => import('./renderers/PictogramChart'),
  BubbleChart: () => import('./renderers/BubbleChart'),
  SankeyChart: () => import('./renderers/SankeyChart'),
  BumpChart: () => import('./renderers/BumpChart'),
  SunburstChart: () => import('./renderers/SunburstChart'),
  BarRaceChart: () => import('./renderers/BarRaceChart'),
  YouDrawItChart: () => import('./renderers/YouDrawItChart'),
  PackedBubbleChart: () => import('./renderers/PackedBubbleChart'),
};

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
