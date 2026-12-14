import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { BubbleChartComponent } from '../types';

const GRID = { left: 16, right: 32, top: 44, bottom: 40, containLabel: true } as const;
const MAX_DIAMETER = 56;
const MIN_DIAMETER = 8;

/**
 * The mark diameter for a bubble: its area follows the parsed size relative to the largest bubble.
 * Geometry only; the size shown to the viewer is always the given string.
 */
export const bubbleDiameter = (size: string, largest: number): number => {
  const parsed = Number(size);
  if (!Number.isFinite(parsed) || largest <= 0 || parsed <= 0) return MIN_DIAMETER;
  return Math.max(MIN_DIAMETER, Math.sqrt(parsed / largest) * MAX_DIAMETER);
};

/**
 * The fixed ECharts option for a catalogue BubbleChart: one scatter series per point, so each point
 * takes its own colour from the chart palette (the same order a radar uses) and its name in the legend;
 * marks are sized from the size column. The tooltip prints the given strings, never the parsed numbers.
 */
export const bubbleChartOption = (part: BubbleChartComponent): EChartsCoreOption => {
  const largest = part.points.reduce((most, point) => Math.max(most, Number(point.size) || 0), 0);
  return {
    ...chartMotion(),
    grid: GRID,
    legend: { bottom: 0, data: part.points.map((point) => point.label) },
    tooltip: {
      trigger: 'item',
      formatter: (item: { seriesIndex: number }) => {
        const point = part.points[item.seriesIndex];
        if (!point) return '';
        return [
          point.label,
          `${part.xLabel}: ${point.x}`,
          `${part.yLabel}: ${point.y}`,
          `${part.sizeLabel}: ${point.size} ${part.unit}`,
        ].join('<br/>');
      },
    },
    xAxis: { type: 'value', name: part.xLabel, nameLocation: 'middle', nameGap: 28, scale: true },
    yAxis: {
      type: 'value',
      name: part.yLabel,
      nameLocation: 'end',
      nameTextStyle: { align: 'left' },
      scale: true,
    },
    series: part.points.map((point) => ({
      type: 'scatter',
      name: point.label,
      data: [{ name: point.label, value: [Number(point.x), Number(point.y)] }],
      symbolSize: bubbleDiameter(point.size, largest),
      itemStyle: { opacity: 0.7 },
    })),
  };
};
