import type { EChartsCoreOption } from 'echarts/core';
import { DRAW_TEXT } from './displayText';
import { drawAxisBounds } from './drawEstimate';

const GRID = { left: 16, right: 24, top: 40, bottom: 8, containLabel: true } as const;

/**
 * What the chart draws at one moment. `shown` holds only the values the viewer may see: the given
 * points before the reveal, every point after it. The hidden values are never in it before then.
 */
export interface YouDrawItView {
  unit: string;
  seriesName: string;
  categories: string[];
  /** Exact decimal strings; shorter than `categories` until the reveal. */
  shown: string[];
  /** What the viewer typed, per category index; empty or not a number draws no point. */
  estimates: Record<number, string>;
  /** Index of the first hidden category. */
  revealFrom: number;
  revealed: boolean;
}

const parsedOrNull = (text: string | undefined): number | null => {
  if (text === undefined || text.trim() === '') return null;
  const parsed = Number(text);
  return Number.isFinite(parsed) ? parsed : null;
};

/**
 * One line per series over every category: "given" is the visible points, "estimate" starts at the
 * last given point and follows the viewer's numbers, and after the reveal "actual" runs from the
 * last given point through the revealed ones. Parsed numbers place points only.
 */
export const youDrawItChartOption = (view: YouDrawItView): EChartsCoreOption => {
  const anchor = view.revealFrom - 1;
  const anchorValue = parsedOrNull(view.shown[anchor]);
  const given = view.categories.map((_, at) =>
    at < view.revealFrom ? parsedOrNull(view.shown[at]) : null,
  );
  const estimate = view.categories.map((_, at) => {
    if (at === anchor) return anchorValue;
    return at >= view.revealFrom ? parsedOrNull(view.estimates[at]) : null;
  });
  const actual = view.categories.map((_, at) =>
    at >= anchor ? parsedOrNull(view.shown[at]) : null,
  );
  const numbers = (values: Array<number | null>) =>
    values.filter((value): value is number => value !== null);
  const visible = numbers(view.revealed ? [...given, ...actual] : given);
  const bounds = drawAxisBounds(visible, numbers(estimate));
  const givenText = (series: string, at: number) =>
    series === DRAW_TEXT.estimate ? (view.estimates[at] ?? '') : (view.shown[at] ?? '');
  return {
    animation: false,
    grid: GRID,
    legend: { top: 0 },
    tooltip: {
      trigger: 'item',
      formatter: (item: { seriesName: string; name: string; dataIndex: number }) =>
        `${item.seriesName}, ${item.name}: ${givenText(item.seriesName, item.dataIndex)} ${view.unit}`,
    },
    xAxis: { type: 'category', data: view.categories },
    yAxis: {
      type: 'value',
      name: view.unit,
      nameLocation: 'end',
      min: bounds.min,
      max: bounds.max,
    },
    series: [
      { type: 'line', name: view.seriesName, data: given, symbolSize: 7 },
      {
        type: 'line',
        name: DRAW_TEXT.estimate,
        data: estimate,
        lineStyle: { type: 'dashed' },
        symbolSize: 7,
      },
      ...(view.revealed
        ? [{ type: 'line', name: DRAW_TEXT.actual, data: actual, symbolSize: 7 }]
        : []),
    ],
  };
};
