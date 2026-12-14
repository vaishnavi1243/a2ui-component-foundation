import type { EChartsCoreOption } from 'echarts/core';
import type {
  DonutChartComponent,
  HeatmapChartComponent,
  StackedBarChartComponent,
  TreemapChartComponent,
  WaterfallChartComponent,
} from '../types';
import { heatmapAxes } from './heatmapChartOption';

/** The parts of an ECharts mouse event the linked highlight reads. */
export interface ChartEvent {
  name?: string;
  seriesName?: string;
  data?: unknown;
  dataIndex?: number;
  componentType?: string;
}

/** One ECharts `highlight` action; the chart picks out the marks it names. */
export interface HighlightAction {
  seriesIndex?: number | number[];
  seriesName?: string;
  dataIndex?: number | number[];
  name?: string;
}

/** How one chart type finds the entity of a mark and the marks of an entity. */
export interface LinkedConfig {
  /** `series` dims every other series; `self` dims every other mark. */
  focus: 'self' | 'series';
  entityOf: (event: ChartEvent) => string | undefined;
  actions: (entity: string) => HighlightAction[];
}

/** A chart's config joined to the step's shared state. */
export interface LinkedBinding extends LinkedConfig {
  active: string | null;
  hover: (entity: string | null) => void;
  toggle: (entity: string) => void;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** The option with every series set to dim the rest when one mark or series is highlighted. */
export const withFocus = (
  option: EChartsCoreOption,
  focus: 'self' | 'series',
): EChartsCoreOption => {
  const series: unknown = (option as { series?: unknown }).series;
  if (!Array.isArray(series)) return option;
  return {
    ...option,
    series: series.map((item: unknown) => {
      if (!isRecord(item)) return item;
      const emphasis = isRecord(item.emphasis) ? item.emphasis : {};
      return { ...item, emphasis: { focus, ...emphasis } };
    }),
  };
};

const indicesWhere = <Item>(items: Item[], matches: (item: Item) => boolean): number[] =>
  items.flatMap((item, at) => (matches(item) ? [at] : []));

/** Stacked bar: the entity is the series (business unit); the category is not an entity. */
export const stackedBarLinks = (_part: StackedBarChartComponent): LinkedConfig => ({
  focus: 'series',
  entityOf: (event) => event.seriesName,
  actions: (entity) => [{ seriesName: entity }],
});

/** Treemap: the entity is a leaf tile's name. */
export const treemapLinks = (_part: TreemapChartComponent): LinkedConfig => ({
  focus: 'self',
  entityOf: (event) => event.name,
  actions: (entity) => [{ seriesIndex: 0, name: entity }],
});

/** Donut: the entity is a slice's label. */
export const donutLinks = (_part: DonutChartComponent): LinkedConfig => ({
  focus: 'self',
  entityOf: (event) => event.name,
  actions: (entity) => [{ seriesIndex: 0, name: entity }],
});

/** Heatmap: the entity is a row label; its cells are the cells whose row it is. */
export const heatmapLinks = (part: HeatmapChartComponent): LinkedConfig => {
  const { rows } = heatmapAxes(part.cells);
  return {
    focus: 'self',
    entityOf: (event) => {
      const row = Array.isArray(event.data) ? Number(event.data[1]) : Number.NaN;
      return rows[row];
    },
    actions: (entity) => [
      { seriesIndex: 0, dataIndex: indicesWhere(part.cells, (cell) => cell.row === entity) },
    ],
  };
};

/** Waterfall: the entity is a step's label; its bar is the same index in both visible series. */
export const waterfallLinks = (part: WaterfallChartComponent): LinkedConfig => ({
  focus: 'self',
  entityOf: (event) => event.name,
  actions: (entity) => {
    const at = indicesWhere(part.steps, (step) => step.label === entity);
    return [
      { seriesIndex: 1, dataIndex: at },
      { seriesIndex: 2, dataIndex: at },
    ];
  },
});
