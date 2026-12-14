import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { GaugeChartComponent } from '../types';

const ZERO = '0';
const RADIUS = '90%';
// One split gives exactly two scale labels: the two ends of the range.
const END_SPLITS = 1;
const AXIS_LABEL_FONT_SIZE = 12;
const END_LABEL_DISTANCE = 6;
const POINTER_LENGTH = '55%';
const POINTER_WIDTH = 5;
const TITLE_OFFSET = '18%';
const DETAIL_OFFSET = '38%';

/** The lower end of the range as given; zero when the surface left it out. */
export const gaugeMin = (part: GaugeChartComponent): string => part.min ?? ZERO;

/**
 * The fixed ECharts option for a catalogue GaugeChart: one value on a range. Parsed numbers place
 * the pointer only; the two scale labels and the reading print the given strings. The target, when
 * there is one, is printed beside the chart by the part, not drawn from computed values.
 */
export const gaugeChartOption = (part: GaugeChartComponent): EChartsCoreOption => {
  const min = gaugeMin(part);
  return {
    ...chartMotion(),
    tooltip: { formatter: () => `${part.title}: ${part.value} ${part.unit}` },
    series: [
      {
        type: 'gauge',
        radius: RADIUS,
        min: Number(min),
        max: Number(part.max),
        splitNumber: END_SPLITS,
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: {
          distance: END_LABEL_DISTANCE,
          // Sized here, not left to ECharts' own default, so the theme's text scale reaches it.
          fontSize: AXIS_LABEL_FONT_SIZE,
          formatter: (tick: number) => {
            if (tick === Number(min)) return min;
            return tick === Number(part.max) ? part.max : '';
          },
        },
        pointer: { length: POINTER_LENGTH, width: POINTER_WIDTH },
        progress: { show: true },
        // The name and the reading sit below the pivot, clear of the pointer and the end labels.
        title: { offsetCenter: [0, TITLE_OFFSET], fontSize: 13 },
        detail: {
          formatter: () => `${part.value} ${part.unit}`,
          fontSize: 16,
          offsetCenter: [0, DETAIL_OFFSET],
        },
        data: [{ value: Number(part.value), name: part.title }],
      },
    ],
  };
};
