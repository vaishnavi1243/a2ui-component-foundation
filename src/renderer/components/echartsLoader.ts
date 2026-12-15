/**
 * Loads ECharts on first use, so the library's main bundle carries none of it: a page that never draws a chart
 * never downloads it. The chart, component and renderer modules are registered once, together.
 */
import type * as EChartsCore from 'echarts/core';

type ECharts = typeof EChartsCore;

let loaded: ECharts | null = null;
let pending: Promise<ECharts> | null = null;

const load = async (): Promise<ECharts> => {
  const [core, charts, components, renderers] = await Promise.all([
    import('echarts/core'),
    import('echarts/charts'),
    import('echarts/components'),
    import('echarts/renderers'),
  ]);
  core.use([
    charts.BarChart,
    charts.CustomChart,
    charts.GaugeChart,
    charts.HeatmapChart,
    charts.LineChart,
    charts.PieChart,
    charts.RadarChart,
    charts.SankeyChart,
    charts.ScatterChart,
    charts.SunburstChart,
    charts.TreeChart,
    charts.TreemapChart,
    components.GridComponent,
    components.LegendComponent,
    components.MarkLineComponent,
    components.RadarComponent,
    components.TooltipComponent,
    components.VisualMapComponent,
    renderers.SVGRenderer,
  ]);
  loaded = core;
  return core;
};

/** ECharts, loaded once; a failed load can be tried again by the next caller. */
export const loadECharts = (): Promise<ECharts> => {
  pending ??= load().catch((error: unknown) => {
    pending = null;
    throw error;
  });
  return pending;
};

/** ECharts if it has already loaded (it has by the time a chart exists), else null. */
export const loadedECharts = (): ECharts | null => loaded;
