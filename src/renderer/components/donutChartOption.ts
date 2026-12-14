import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { DonutChartComponent } from '../types';

const RADIUS = ['45%', '70%'];

/**
 * The fixed ECharts option for a catalogue DonutChart: a ring with one arc per slice, sized by the
 * parsed value (geometry only). Labels, legend and tooltip print the given strings; no percentage
 * or total is computed.
 */
export const donutChartOption = (part: DonutChartComponent): EChartsCoreOption => {
  const given = (at: number) => part.slices[at]?.value ?? '';
  return {
    ...chartMotion(),
    legend: { bottom: 0, data: part.slices.map((slice) => slice.label) },
    tooltip: {
      trigger: 'item',
      formatter: (item: { name: string; dataIndex: number }) =>
        `${item.name}: ${given(item.dataIndex)} ${part.unit}`,
    },
    series: [
      {
        type: 'pie',
        radius: RADIUS,
        avoidLabelOverlap: true,
        label: {
          formatter: (item: { name: string; dataIndex: number }) =>
            `${item.name}: ${given(item.dataIndex)}`,
        },
        data: part.slices.map((slice) => ({ name: slice.label, value: Number(slice.value) })),
      },
    ],
  };
};
