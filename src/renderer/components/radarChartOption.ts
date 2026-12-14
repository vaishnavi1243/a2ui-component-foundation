import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { RadarChartComponent } from '../types';

const RADIUS = '66%';
const CENTER = ['50%', '46%'];

/**
 * The fixed ECharts option for a catalogue RadarChart: one polygon per profile over the named axes.
 * Parsed numbers place the vertices only; the tooltip prints the given strings.
 */
export const radarChartOption = (part: RadarChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  legend: { bottom: 0, data: part.profiles.map((profile) => profile.name) },
  tooltip: {
    trigger: 'item',
    formatter: (item: { dataIndex: number }) => {
      const profile = part.profiles[item.dataIndex];
      if (!profile) return '';
      const lines = part.axes.map(
        (axis, at) => `${axis.name}: ${profile.values[at] ?? ''} ${part.unit}`,
      );
      return [profile.name, ...lines].join('<br/>');
    },
  },
  radar: {
    radius: RADIUS,
    center: CENTER,
    indicator: part.axes.map((axis) => ({ name: axis.name, max: Number(axis.max) })),
  },
  series: [
    {
      type: 'radar',
      data: part.profiles.map((profile) => ({
        name: profile.name,
        value: profile.values.map(Number),
      })),
    },
  ],
});
