import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { BarRaceChartComponent, BarRaceFrame } from '../types';

const GRID = { left: 16, right: 72, top: 24, bottom: 8, containLabel: true } as const;

/** What the bar race draws at one moment: the unit, one frame and the axis end shared by all frames. */
export interface BarRaceView {
  unit: string;
  frame: BarRaceFrame;
  /** The largest parsed value of any frame, so the scale does not jump between periods. */
  axisMax: number;
}

/** The largest parsed value across every frame (geometry only). */
export const barRaceAxisMax = (part: BarRaceChartComponent): number =>
  part.frames.reduce(
    (most, frame) =>
      frame.entries.reduce((inner, entry) => Math.max(inner, Number(entry.value) || 0), most),
    0,
  );

/**
 * The fixed ECharts option for one frame of a catalogue BarRaceChart: horizontal bars in the given
 * entry order (never re-sorted), labelled with the given strings. Marks draw in with chartMotion; moving
 * between frames is the viewer's own step.
 */
export const barRaceChartOption = (view: BarRaceView): EChartsCoreOption => ({
  ...chartMotion(),
  grid: GRID,
  tooltip: {
    trigger: 'item',
    formatter: (item: { dataIndex: number }) => {
      const entry = view.frame.entries[item.dataIndex];
      return entry ? `${entry.label}: ${entry.value} ${view.unit}` : '';
    },
  },
  xAxis: { type: 'value', name: view.unit, nameLocation: 'end', min: 0, max: view.axisMax },
  yAxis: { type: 'category', inverse: true, data: view.frame.entries.map((entry) => entry.label) },
  series: [
    {
      type: 'bar',
      label: {
        show: true,
        position: 'right',
        formatter: (item: { dataIndex: number }) => view.frame.entries[item.dataIndex]?.value ?? '',
      },
      data: view.frame.entries.map((entry) => Number(entry.value)),
    },
  ],
});
