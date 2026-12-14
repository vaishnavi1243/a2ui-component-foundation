import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { HeatmapCell, HeatmapChartComponent } from '../types';

const GRID = { left: 16, right: 24, top: 8, bottom: 56, containLabel: true } as const;

/** How far the column names tilt so every one can be shown without overlapping. */
const COLUMN_LABEL_TILT_DEGREES = 30;

/** Row and column labels in the order they first appear in the cells. */
export const heatmapAxes = (cells: HeatmapCell[]) => ({
  rows: [...new Set(cells.map((cell) => cell.row))],
  columns: [...new Set(cells.map((cell) => cell.column))],
});

/** The cells holding the lowest and highest parsed value, so their given strings label the scale. */
const extremes = (cells: HeatmapCell[]) => {
  let low: HeatmapCell | undefined;
  let high: HeatmapCell | undefined;
  for (const cell of cells) {
    if (Number.isNaN(Number(cell.value))) continue;
    if (!low || Number(cell.value) < Number(low.value)) low = cell;
    if (!high || Number(cell.value) > Number(high.value)) high = cell;
  }
  return { low, high };
};

/**
 * The fixed ECharts option for a catalogue HeatmapChart: one coloured cell per row/column pair.
 * The parsed value drives the colour scale only; the scale's end labels and every tooltip print
 * the given decimal strings.
 */
export const heatmapChartOption = (part: HeatmapChartComponent): EChartsCoreOption => {
  const { rows, columns } = heatmapAxes(part.cells);
  const { low, high } = extremes(part.cells);
  const given = new Map(part.cells.map((cell) => [`${cell.column}|${cell.row}`, cell.value]));
  return {
    ...chartMotion(),
    grid: GRID,
    tooltip: {
      trigger: 'item',
      formatter: (item: { data: unknown }) => {
        const [column, row] = Array.isArray(item.data) ? item.data : [];
        const label = `${columns[Number(column)] ?? ''}, ${rows[Number(row)] ?? ''}`;
        return `${label}: ${given.get(`${columns[Number(column)]}|${rows[Number(row)]}`) ?? ''} ${part.unit}`;
      },
    },
    // Every column is named (none skipped to avoid overlap); the names tilt so long ones still fit.
    xAxis: {
      type: 'category',
      data: columns,
      splitArea: { show: true },
      axisLabel: { interval: 0, rotate: COLUMN_LABEL_TILT_DEGREES },
    },
    yAxis: {
      type: 'category',
      data: rows,
      inverse: true,
      splitArea: { show: true },
      axisLabel: { interval: 0 },
    },
    visualMap: {
      type: 'continuous',
      min: Number(low?.value ?? 0),
      max: Number(high?.value ?? 0),
      calculable: false,
      orient: 'horizontal',
      left: 'center',
      bottom: 0,
      text: [high?.value ?? '', low?.value ?? ''],
    },
    series: [
      {
        type: 'heatmap',
        data: part.cells.map((cell) => [
          columns.indexOf(cell.column),
          rows.indexOf(cell.row),
          Number(cell.value),
        ]),
      },
    ],
  };
};
