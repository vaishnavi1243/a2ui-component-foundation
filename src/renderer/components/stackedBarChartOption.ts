import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { StackedBarChartComponent } from '../types';
import { CHART_FALLBACK, type ChartTheme } from '../../theme';

const GRID = { left: 16, right: 24, top: 56, bottom: 8, containLabel: true } as const;
const STACK_NAME = 'total';
const LABEL_FONT_SIZE = 10;

/**
 * The fixed ECharts option for a catalogue StackedBarChart: one bar per category, one stacked
 * segment per series. Parsed numbers size the segments only; labels and tooltips print the given
 * strings, and no total is computed.
 */
export const stackedBarChartOption = (
  part: StackedBarChartComponent,
  theme: ChartTheme = CHART_FALLBACK,
): EChartsCoreOption => {
  const horizontal = part.orientation === 'HORIZONTAL';
  const categoryAxis = { type: 'category', data: part.categories };
  const valueAxis = { type: 'value', name: part.unit, nameLocation: 'end' };
  const given = (seriesIndex: number, at: number) => part.series[seriesIndex]?.points[at] ?? '';
  return {
    ...chartMotion(),
    grid: GRID,
    legend: { top: 0, data: part.series.map((series) => series.name) },
    tooltip: {
      trigger: 'item',
      formatter: (item: {
        seriesName: string;
        name: string;
        seriesIndex: number;
        dataIndex: number;
      }) =>
        `${item.seriesName}, ${item.name}: ${given(item.seriesIndex, item.dataIndex)} ${part.unit}`,
    },
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal ? { ...categoryAxis, inverse: true } : valueAxis,
    series: part.series.map((series, seriesIndex) => ({
      type: 'bar',
      name: series.name,
      stack: STACK_NAME,
      data: series.points.map((point) => Number(point)),
      label: {
        show: true,
        fontSize: LABEL_FONT_SIZE,
        // The value sits inside a coloured segment, so it takes the theme's on-fill colour, not the axis label's.
        color: theme.labelOnFill,
        textBorderWidth: 0,
        formatter: (item: { dataIndex: number }) => given(seriesIndex, item.dataIndex),
      },
      // Dense stacks would print labels over each other: the ones that do not fit are dropped, and
      // every value stays in the tooltip and the screen-reader table.
      labelLayout: { hideOverlap: true },
    })),
  };
};
