import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { BumpChartComponent } from '../types';
import { CHART_TEXT } from './displayText';

const GRID = { left: 16, right: 110, top: 24, bottom: 8, containLabel: true } as const;
const SYMBOL_SIZE = 9;
const LINE_WIDTH = 3;
const FIRST_RANK = 1;

/** The worst (largest) rank drawn, so the axis holds every series; at least the first rank. */
export const bumpWorstRank = (part: BumpChartComponent): number =>
  part.series.reduce((worst, series) => Math.max(worst, ...series.ranks), FIRST_RANK);

/**
 * The fixed ECharts option for a catalogue BumpChart: one line per series, rank 1 at the top, whole
 * rank ticks only, the series name at the end of its line. No value is computed.
 */
export const bumpChartOption = (part: BumpChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  grid: GRID,
  tooltip: {
    trigger: 'item',
    formatter: (item: { seriesName: string; name: string; value: number }) =>
      `${item.seriesName}, ${item.name}: ${CHART_TEXT.rank} ${item.value}`,
  },
  xAxis: { type: 'category', data: part.categories, boundaryGap: false },
  yAxis: {
    type: 'value',
    inverse: true,
    min: FIRST_RANK,
    max: bumpWorstRank(part),
    interval: 1,
    minInterval: 1,
    name: CHART_TEXT.rank,
    nameLocation: 'end',
    axisLabel: { formatter: (value: number) => String(value) },
  },
  series: part.series.map((series) => ({
    type: 'line',
    name: series.name,
    symbolSize: SYMBOL_SIZE,
    lineStyle: { width: LINE_WIDTH },
    endLabel: { show: true, formatter: '{a}' },
    emphasis: { focus: 'series' },
    data: series.ranks,
  })),
});
