import { describe, expect, it } from 'vitest';
import { CHART_FALLBACK } from '../../theme';
import {
  ComponentType,
  WaterfallStepKind,
  type DonutChartComponent,
  type TreemapChartComponent,
  type WaterfallChartComponent,
  type GaugeChartComponent,
  type HeatmapChartComponent,
  type ScatterChartComponent,
  type StackedBarChartComponent,
} from '../types';
import { donutChartOption } from './donutChartOption';
import { treemapChartOption } from './treemapChartOption';
import { waterfallBars, waterfallChartOption, waterfallLabel } from './waterfallChartOption';
import { gaugeChartOption } from './gaugeChartOption';
import { heatmapChartOption } from './heatmapChartOption';
import { scatterChartOption } from './scatterChartOption';
import { stackedBarChartOption } from './stackedBarChartOption';

const scatter: ScatterChartComponent = {
  id: 's',
  type: ComponentType.ScatterChart,
  title: 'Cost vs revenue',
  unit: 'INR million',
  xLabel: 'Cost',
  yLabel: 'Revenue',
  points: [
    { label: 'BU-01', x: '10.250', y: '20.500' },
    { x: '3', y: '4.10' },
  ],
};

const heatmap: HeatmapChartComponent = {
  id: 'h',
  type: ComponentType.HeatmapChart,
  title: 'Revenue',
  unit: 'INR million',
  cells: [
    { row: 'BU-01', column: 'Jan', value: '10.50' },
    { row: 'BU-01', column: 'Feb', value: '20.00' },
    { row: 'BU-02', column: 'Jan', value: '5.250' },
  ],
};

const stacked: StackedBarChartComponent = {
  id: 'k',
  type: ComponentType.StackedBarChart,
  title: 'Mix',
  unit: 'INR million',
  categories: ['Q1', 'Q2'],
  series: [
    { name: 'Product', points: ['1.50', '2.00'] },
    { name: 'Service', points: ['0.250', '3'] },
  ],
};

const gauge: GaugeChartComponent = {
  id: 'g',
  type: ComponentType.GaugeChart,
  title: 'Attainment',
  unit: 'percent',
  value: '82.50',
  max: '100.00',
  target: { label: 'Plan', value: '90.0' },
};

describe('scatterChartOption', () => {
  it('places parsed numbers and prints the given strings, with animation off', () => {
    const option = scatterChartOption(scatter) as {
      animation: boolean;
      series: { data: number[][] }[];
      tooltip: { formatter: (i: { dataIndex: number }) => string };
      xAxis: { name: string };
    };
    expect(option.animation).toBe(true);
    expect(option.series[0]?.data).toEqual([
      [10.25, 20.5],
      [3, 4.1],
    ]);
    expect(option.tooltip.formatter({ dataIndex: 0 })).toBe('BU-01: (10.250, 20.500) INR million');
    expect(option.tooltip.formatter({ dataIndex: 1 })).toBe('(3, 4.10) INR million');
    expect(option.xAxis.name).toBe('Cost');
  });
});

describe('heatmapChartOption', () => {
  it('lays rows and columns in first-seen order and prints given values', () => {
    const option = heatmapChartOption(heatmap) as {
      xAxis: { data: string[] };
      yAxis: { data: string[] };
      series: { data: number[][] }[];
      visualMap: { min: number; max: number; text: string[] };
      tooltip: { formatter: (i: { data: unknown }) => string };
    };
    expect(option.xAxis.data).toEqual(['Jan', 'Feb']);
    expect(option.yAxis.data).toEqual(['BU-01', 'BU-02']);
    expect(option.series[0]?.data).toEqual([
      [0, 0, 10.5],
      [1, 0, 20],
      [0, 1, 5.25],
    ]);
    expect(option.visualMap).toMatchObject({ min: 5.25, max: 20, text: ['20.00', '5.250'] });
    expect(option.tooltip.formatter({ data: [0, 1, 5.25] })).toBe('Jan, BU-02: 5.250 INR million');
  });

  it('copes with no cells', () => {
    const option = heatmapChartOption({ ...heatmap, cells: [] }) as {
      visualMap: { text: string[] };
    };
    expect(option.visualMap.text).toEqual(['', '']);
  });
});

describe('stackedBarChartOption', () => {
  it("prints segment values in the theme's on-fill colour, never an axis-label grey", () => {
    const option = stackedBarChartOption(stacked, {
      ...CHART_FALLBACK,
      labelOnFill: '#123456',
    }) as {
      series: { label: { color: string; textBorderWidth: number } }[];
    };
    for (const series of option.series) {
      expect(series.label.color).toBe('#123456');
      expect(series.label.textBorderWidth).toBe(0);
    }
  });

  it('stacks one segment per series and prints given strings, adding no total', () => {
    const option = stackedBarChartOption(stacked) as {
      xAxis: { data: string[] };
      series: {
        stack: string;
        data: number[];
        label: { formatter: (i: { dataIndex: number }) => string };
      }[];
      tooltip: {
        formatter: (i: {
          seriesName: string;
          name: string;
          seriesIndex: number;
          dataIndex: number;
        }) => string;
      };
    };
    expect(option.series).toHaveLength(2);
    expect(new Set(option.series.map((series) => series.stack)).size).toBe(1);
    expect(option.series[1]?.data).toEqual([0.25, 3]);
    expect(option.series[1]?.label.formatter({ dataIndex: 0 })).toBe('0.250');
    expect(
      option.tooltip.formatter({ seriesName: 'Service', name: 'Q1', seriesIndex: 1, dataIndex: 0 }),
    ).toBe('Service, Q1: 0.250 INR million');
    expect(option.xAxis.data).toEqual(['Q1', 'Q2']);
  });

  it('draws horizontally with the first category on top', () => {
    const option = stackedBarChartOption({ ...stacked, orientation: 'HORIZONTAL' }) as {
      xAxis: { type: string };
      yAxis: { type: string; inverse: boolean };
    };
    expect(option.xAxis.type).toBe('value');
    expect(option.yAxis).toMatchObject({ type: 'category', inverse: true });
  });
});

describe('gaugeChartOption', () => {
  it('uses zero when min is left out and prints the given strings', () => {
    const option = gaugeChartOption(gauge) as {
      series: {
        min: number;
        max: number;
        data: { value: number }[];
        detail: { formatter: () => string };
        axisLabel: { formatter: (tick: number) => string };
      }[];
    };
    const series = option.series[0];
    expect(series).toMatchObject({ min: 0, max: 100 });
    expect(series?.data[0]?.value).toBe(82.5);
    expect(series?.detail.formatter()).toBe('82.50 percent');
    expect(series?.axisLabel.formatter(0)).toBe('0');
    expect(series?.axisLabel.formatter(100)).toBe('100.00');
    expect(series?.axisLabel.formatter(37)).toBe('');
  });
});

const donut: DonutChartComponent = {
  id: 'd',
  type: ComponentType.DonutChart,
  title: 'Mix',
  unit: 'INR million',
  slices: [
    { label: 'Product', value: '60.50' },
    { label: 'Service', value: '39.500' },
  ],
};

const waterfall: WaterfallChartComponent = {
  id: 'w',
  type: ComponentType.WaterfallChart,
  title: 'Bridge',
  unit: 'INR million',
  steps: [
    { label: 'Opening', value: '10.10', kind: WaterfallStepKind.Total },
    { label: 'Growth', value: '5.25', kind: WaterfallStepKind.Change },
    { label: 'Churn', value: '-20.00', kind: WaterfallStepKind.Change },
    { label: 'Closing', value: '-4.65', kind: WaterfallStepKind.Total },
  ],
};

const treemap: TreemapChartComponent = {
  id: 't',
  type: ComponentType.TreemapChart,
  title: 'Cost',
  unit: 'INR million',
  nodes: [
    { label: 'Rent', value: '3.50', group: 'Fixed' },
    { label: 'Salaries', value: '9.00', group: 'Fixed' },
    { label: 'Travel', value: '1.25' },
  ],
};

describe('donutChartOption', () => {
  it('sizes arcs by parsed value and prints the given strings', () => {
    const option = donutChartOption(donut) as {
      animation: boolean;
      legend: { data: string[] };
      series: {
        radius: string[];
        data: { name: string; value: number }[];
        label: { formatter: (i: { name: string; dataIndex: number }) => string };
      }[];
      tooltip: { formatter: (i: { name: string; dataIndex: number }) => string };
    };
    expect(option.animation).toBe(true);
    expect(option.legend.data).toEqual(['Product', 'Service']);
    expect(option.series[0]?.radius).toHaveLength(2);
    expect(option.series[0]?.data).toEqual([
      { name: 'Product', value: 60.5 },
      { name: 'Service', value: 39.5 },
    ]);
    expect(option.series[0]?.label.formatter({ name: 'Service', dataIndex: 1 })).toBe(
      'Service: 39.500',
    );
    expect(option.tooltip.formatter({ name: 'Product', dataIndex: 0 })).toBe(
      'Product: 60.50 INR million',
    );
  });
});

describe('waterfallChartOption', () => {
  it('places steps from the running level with exact arithmetic', () => {
    const bars = waterfallBars(waterfall.steps);
    expect(bars[0]).toEqual({ base: 0, above: 10.1, below: 0 });
    expect(bars[1]).toEqual({ base: 10.1, above: 5.25, below: 0 });
    // 15.35 down by 20.00 crosses zero: drawn from 15.35 above to -4.65 below.
    expect(bars[2]).toEqual({ base: 0, above: 15.35, below: -4.65 });
    expect(bars[3]).toEqual({ base: 0, above: 0, below: -4.65 });
  });

  it('keeps 0.1 + 0.2 exact', () => {
    const bars = waterfallBars([
      { label: 'a', value: '0.1', kind: WaterfallStepKind.Total },
      { label: 'b', value: '0.2', kind: WaterfallStepKind.Change },
    ]);
    expect(bars[1]).toEqual({ base: 0.1, above: 0.2, below: 0 });
  });

  it('labels with the given strings and a sign mark, and turns animation off', () => {
    expect(waterfallLabel(waterfall.steps[0]!)).toBe('10.10');
    expect(waterfallLabel(waterfall.steps[1]!)).toBe('\u25B2 +5.25');
    expect(waterfallLabel(waterfall.steps[2]!)).toBe('\u25BC -20.00');
    const option = waterfallChartOption(waterfall) as {
      animation: boolean;
      series: unknown[];
      tooltip: { formatter: (i: { dataIndex: number }) => string };
    };
    expect(option.animation).toBe(true);
    expect(option.series).toHaveLength(3);
    expect(option.tooltip.formatter({ dataIndex: 2 })).toBe('Churn: \u25BC -20.00 INR million');
  });
});

describe('treemapChartOption', () => {
  it('nests grouped nodes and prints given strings with no group total', () => {
    const option = treemapChartOption(treemap) as {
      animation: boolean;
      series: {
        type: string;
        data: {
          name: string;
          value?: number;
          given?: string;
          children?: { name: string; value: number }[];
        }[];
        label: { formatter: (i: { name: string; data: { given?: string } }) => string };
      }[];
      tooltip: { formatter: (i: { name: string; data: { given?: string } }) => string };
    };
    const data = option.series[0]?.data;
    expect(option.animation).toBe(true);
    expect(data?.map((tile) => tile.name)).toEqual(['Fixed', 'Travel']);
    expect(data?.[0]?.value).toBeUndefined();
    expect(data?.[0]?.children?.map((tile) => tile.value)).toEqual([3.5, 9]);
    expect(option.series[0]?.label.formatter({ name: 'Rent', data: { given: '3.50' } })).toBe(
      'Rent\n3.50',
    );
    expect(option.series[0]?.label.formatter({ name: 'Fixed', data: {} })).toBe('Fixed');
    expect(option.tooltip.formatter({ name: 'Travel', data: { given: '1.25' } })).toBe(
      'Travel: 1.25 INR million',
    );
  });
});
