import { CHART_FALLBACK, type ChartTheme } from '../../theme';
import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { BulletChartComponent } from '../types';
import { CHART_TEXT } from './displayText';

const GRID = { left: 16, right: 24, top: 24, bottom: 8, containLabel: true } as const;
const BAND_WIDTH = '64%';
const ACTUAL_WIDTH = '24%';
const TARGET_MARKER_SIZE = [3, 28] as const;
const BAND_ALPHA_DARKEST = 0.4;
const BAND_ALPHA_STEP = 0.12;
const BAND_ALPHA_LIGHTEST = 0.1;

/** How strongly one band shows: the lowest band is darkest, wider bands fade. Index 0 is the lowest. */
const bandOpacity = (index: number): number =>
  Math.max(BAND_ALPHA_LIGHTEST, BAND_ALPHA_DARKEST - index * BAND_ALPHA_STEP);

/** The most bands any row has; every row's bands are drawn on the same series by position. */
export const bulletBandCount = (part: BulletChartComponent): number =>
  part.rows.reduce((most, row) => Math.max(most, row.ranges.length), 0);

/**
 * The fixed ECharts option for a catalogue BulletChart: one horizontal row per entry with the
 * qualitative bands behind a narrower actual bar and a target marker. Parsed numbers place marks
 * only; tooltips print the given strings.
 */
export const bulletChartOption = (
  part: BulletChartComponent,
  theme: ChartTheme = CHART_FALLBACK,
): EChartsCoreOption => {
  const bands = bulletBandCount(part);
  const bandSeries = Array.from({ length: bands }, (_, index) => bands - 1 - index).map((band) => ({
    type: 'bar',
    name: `band-${band}`,
    barGap: '-100%',
    barWidth: BAND_WIDTH,
    silent: true,
    itemStyle: { color: theme.band, opacity: bandOpacity(band) },
    // A row with fewer bands leaves this one out.
    data: part.rows.map((row) =>
      row.ranges[band] === undefined ? null : Number(row.ranges[band]),
    ),
  }));
  return {
    ...chartMotion(),
    grid: GRID,
    tooltip: {
      trigger: 'item',
      formatter: (item: { seriesName: string; dataIndex: number }) => {
        const row = part.rows[item.dataIndex];
        if (!row) return '';
        if (item.seriesName === 'actual') return `${row.label}: ${row.actual} ${part.unit}`;
        if (item.seriesName === 'target')
          return `${row.label}, ${CHART_TEXT.target}: ${row.target} ${part.unit}`;
        const band = Number(item.seriesName.replace('band-', ''));
        return `${row.label}: ${row.ranges[band] ?? ''} ${part.unit}`;
      },
    },
    xAxis: { type: 'value', name: part.unit, nameLocation: 'end' },
    yAxis: { type: 'category', inverse: true, data: part.rows.map((row) => row.label) },
    series: [
      ...bandSeries,
      {
        type: 'bar',
        name: 'actual',
        barGap: '-100%',
        barWidth: ACTUAL_WIDTH,
        z: 3,
        label: {
          show: true,
          position: 'right',
          formatter: (item: { dataIndex: number }) => part.rows[item.dataIndex]?.actual ?? '',
        },
        data: part.rows.map((row) => Number(row.actual)),
      },
      {
        type: 'scatter',
        name: 'target',
        symbol: 'rect',
        symbolSize: TARGET_MARKER_SIZE,
        z: 4,
        data: part.rows.map((row, index) => [Number(row.target), index]),
      },
    ],
  };
};
