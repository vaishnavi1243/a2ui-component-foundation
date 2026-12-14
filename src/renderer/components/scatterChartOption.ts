import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { ScatterChartComponent } from '../types';

const GRID = { left: 16, right: 24, top: 32, bottom: 24, containLabel: true } as const;
const SYMBOL_SIZE = 10;

/**
 * The fixed ECharts option for a catalogue ScatterChart: one mark per point, placed by the parsed
 * x and y (geometry only). The tooltip prints the given strings, never the parsed numbers.
 */
export const scatterChartOption = (part: ScatterChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  grid: GRID,
  tooltip: {
    trigger: 'item',
    formatter: (item: { dataIndex: number }) => {
      const point = part.points[item.dataIndex];
      if (!point) return '';
      const name = point.label ? `${point.label}: ` : '';
      return `${name}(${point.x}, ${point.y}) ${part.unit}`;
    },
  },
  xAxis: {
    type: 'value',
    name: part.xLabel ?? '',
    nameLocation: 'middle',
    nameGap: 28,
    scale: true,
  },
  yAxis: { type: 'value', name: part.yLabel ?? '', nameLocation: 'end', scale: true },
  series: [
    {
      type: 'scatter',
      symbolSize: SYMBOL_SIZE,
      data: part.points.map((point) => [Number(point.x), Number(point.y)]),
    },
  ],
});
