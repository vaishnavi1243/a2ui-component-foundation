import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { BarChartComponent } from '../types';

const BAR_WIDTH_PERCENT = '45%';
const GRID = { left: 16, right: 24, top: 24, bottom: 8, containLabel: true } as const;

/**
 * The fixed ECharts option for a catalogue BarChart. The server sends data only (labels and
 * decimal strings); this template is the only place options are made, so a surface can never
 * carry its own chart options or code. Numbers are used for geometry only: every printed value
 * is the string that was given.
 */
export const barChartOption = (part: BarChartComponent): EChartsCoreOption => {
  const given = new Map(part.bars.map((bar) => [bar.label, bar.value]));
  const horizontal = part.orientation === 'HORIZONTAL';
  const labels = part.bars.map((bar) => bar.label);
  const categoryAxis = { type: 'category', data: labels };
  const valueAxis = { type: 'value', name: part.unit, nameLocation: 'end' };
  return {
    ...chartMotion(),
    grid: GRID,
    tooltip: {
      trigger: 'item',
      formatter: (item: { name: string }) =>
        `${item.name}: ${given.get(item.name) ?? ''} ${part.unit}`,
    },
    // Horizontal draws the first bar at the top, so the server's order reads top to bottom.
    xAxis: horizontal ? valueAxis : categoryAxis,
    yAxis: horizontal ? { ...categoryAxis, inverse: true } : valueAxis,
    series: [
      {
        type: 'bar',
        barWidth: BAR_WIDTH_PERCENT,
        // A bar that opens something shows a pointer; the others stay inert.
        ...(part.bars.some((bar) => bar.drill) ? { cursor: 'pointer' } : {}),
        data: part.bars.map((bar) => Number(bar.value)),
        label: {
          show: true,
          position: horizontal ? 'right' : 'top',
          formatter: (item: { name: string }) => given.get(item.name) ?? '',
        },
      },
    ],
  };
};
