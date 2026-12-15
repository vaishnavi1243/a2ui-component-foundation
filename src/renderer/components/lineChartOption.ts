import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { LineChartComponent } from '../types';

const GRID = { left: 16, right: 24, top: 56, bottom: 8, containLabel: true } as const;

/**
 * The fixed ECharts option for a catalogue LineChart: one line per series over the shared
 * categories. The server sends data only; numbers are used for geometry only and every tooltip
 * prints the original decimal string.
 */
export const lineChartOption = (part: LineChartComponent): EChartsCoreOption => {
  const given = new Map(
    part.series.map((series) => [
      series.name,
      new Map(part.categories.map((category, index) => [category, series.points[index] ?? ''])),
    ]),
  );
  // The axis fits the data, so a target beyond every point would be drawn off the chart; the axis takes it in too.
  const target = part.target ? Number(part.target.value) : Number.NaN;
  const reachTarget = Number.isFinite(target)
    ? {
        min: (range: { min: number }) => Math.min(range.min, target),
        max: (range: { max: number }) => Math.max(range.max, target),
      }
    : {};
  return {
    ...chartMotion(),
    grid: GRID,
    legend: { top: 0, data: part.series.map((series) => series.name) },
    tooltip: {
      trigger: 'item',
      formatter: (item: { seriesName: string; name: string }) =>
        `${item.seriesName}, ${item.name}: ${given.get(item.seriesName)?.get(item.name) ?? ''} ${part.unit}`,
    },
    xAxis: { type: 'category', data: part.categories },
    yAxis: { type: 'value', name: part.unit, nameLocation: 'end', ...reachTarget },
    series: part.series.map((series, index) => ({
      type: 'line',
      name: series.name,
      data: series.points.map((point) => Number(point)),
      symbolSize: 6,
      // One reference line, drawn once, on the first series; its label prints the given string.
      ...(part.target && index === 0
        ? {
            markLine: {
              symbol: 'none',
              silent: true,
              data: [{ yAxis: Number(part.target.value) }],
              label: {
                position: 'insideEndTop',
                formatter: () => `${part.target?.label}: ${part.target?.value}`,
              },
            },
          }
        : {}),
    })),
  };
};
