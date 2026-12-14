import { CHART_FALLBACK, type ChartTheme } from '../../theme';
import type { EChartsCoreOption } from 'echarts/core';
import { PackedBubbleLayout, type PackedBubbleChartComponent } from '../types';
import { CANVAS_HEIGHT, CANVAS_WIDTH, layoutPackedBubbles } from './packedBubbleLayout';

/**
 * A bubble's name is always drawn inside it: the text shrinks to fit (never below the smallest size that
 * is still readable) and, if it still does not fit, ends in an ellipsis; the tooltip has the full name.
 * Only a bubble too small to hold any text goes without.
 */
const LABEL_PIXELS_PER_CHARACTER_PER_POINT = 0.6;
const LABEL_PADDING = 8;
const LABEL_FONT_SIZE = 11;
const LABEL_MIN_FONT_SIZE = 8;
const LABEL_MIN_RADIUS = 14;
const BUBBLE_OPACITY = 0.85;
/** How long the bubbles take to move from one layout to the next (see packedBubbleMorph). */
export const MORPH_DURATION_MS = 700;
const GRID = { left: 8, right: 8, top: 36, bottom: 8 } as const;

interface RenderApi {
  value: (dimension: number) => number;
  coord: (value: number[]) => number[];
  size: (value: number[]) => number[];
  style: (extra?: Record<string, unknown>) => Record<string, unknown>;
  visual: (name: string) => string;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The fixed ECharts option for a catalogue PackedBubbleChart. The layout (cluster, one cluster per
 * group, or beeswarm) is worked out on a virtual canvas by `layoutPackedBubbles`; one custom series per
 * group draws its bubbles, so each group takes its own palette colour and legend entry, and a silent
 * series draws the group names and axis labels. Bubble area follows the size; the tooltip prints the
 * given strings, never parsed numbers.
 */
export const packedBubbleChartOption = (
  part: PackedBubbleChartComponent,
  theme: ChartTheme = CHART_FALLBACK,
): EChartsCoreOption => {
  const layout = layoutPackedBubbles(part.points, part.layout, part.valueLabel);
  const tooltipText = (index: number): string => {
    const point = part.points[index];
    if (!point) return '';
    const lines = [
      point.label,
      `${part.groupLabel}: ${point.group}`,
      `${part.sizeLabel}: ${point.size} ${part.unit}`,
    ];
    if (part.layout === PackedBubbleLayout.Beeswarm)
      lines.push(`${part.valueLabel}: ${point.value}`);
    return lines.join('<br/>');
  };
  const bubbleSeries = layout.groups.map((group) => ({
    type: 'custom',
    name: group,
    coordinateSystem: 'cartesian2d',
    data: layout.bubbles
      .filter((bubble) => bubble.group === group)
      .map((bubble) => ({
        id: String(bubble.index),
        name: part.points[bubble.index]?.label ?? '',
        value: [bubble.x, bubble.y, bubble.radius, bubble.index],
      })),
    renderItem: (_params: unknown, api: RenderApi) => {
      const [centreX, centreY] = api.coord([api.value(0), api.value(1)]);
      const scale = Math.min(
        Math.abs(api.size([1, 0])[0] ?? 0),
        Math.abs(api.size([0, 1])[1] ?? 0),
      );
      const radius = api.value(2) * scale;
      const label = part.points[api.value(3)]?.label ?? '';
      const room = Math.max(radius * 2 - LABEL_PADDING, 0);
      const textScale = theme.fontScale ?? 1;
      const fontSize = Math.max(
        LABEL_MIN_FONT_SIZE * textScale,
        Math.min(
          LABEL_FONT_SIZE * textScale,
          room / Math.max(label.length * LABEL_PIXELS_PER_CHARACTER_PER_POINT, 1),
        ),
      );
      const fits = radius >= LABEL_MIN_RADIUS && label !== '';
      return {
        type: 'group',
        children: [
          {
            type: 'circle',
            id: 'bubble',
            transition: ['shape'],
            shape: { cx: centreX, cy: centreY, r: radius },
            style: api.style({ opacity: BUBBLE_OPACITY }),
          },
          ...(fits
            ? [
                {
                  type: 'text',
                  id: 'name',
                  x: centreX,
                  y: centreY,
                  transition: ['x', 'y'],
                  style: {
                    text: label,
                    fill: theme.tooltipBackground,
                    fontSize,
                    fontFamily: theme.fontFamily,
                    width: room,
                    overflow: 'truncate',
                    ellipsis: '…',
                    align: 'center',
                    verticalAlign: 'middle',
                  },
                  silent: true,
                },
              ]
            : []),
        ],
      };
    },
  }));
  const labelSeries = {
    type: 'custom',
    name: '',
    coordinateSystem: 'cartesian2d',
    silent: true,
    tooltip: { show: false },
    data: layout.labels.map((label) => ({ value: [label.x, label.y], name: label.text })),
    renderItem: (params: { dataIndex: number }, api: RenderApi) => {
      const [x, y] = api.coord([api.value(0), api.value(1)]);
      const text = layout.labels[params.dataIndex]?.text ?? '';
      return {
        type: 'text',
        style: {
          x,
          y,
          text,
          fill: theme.label,
          fontSize: LABEL_FONT_SIZE * (theme.fontScale ?? 1),
          fontFamily: theme.fontFamily,
          align: 'center',
          verticalAlign: 'middle',
        },
      };
    },
  };
  return {
    // The first drawing is instant; a later change of layout moves the bubbles (when the chart was
    // given a previous layout to start from, see packedBubbleMorph).
    animationDuration: 0,
    animationDurationUpdate: prefersReducedMotion() ? 0 : MORPH_DURATION_MS,
    animationEasingUpdate: 'cubicInOut',
    grid: GRID,
    legend: layout.groups.length > 1 ? { top: 0, data: layout.groups } : { show: false },
    tooltip: {
      trigger: 'item',
      formatter: (item: { seriesType: string; value: number[] }) =>
        item.seriesType === 'custom' && item.value.length > 3
          ? tooltipText(item.value[3] ?? -1)
          : '',
    },
    xAxis: { type: 'value', min: 0, max: CANVAS_WIDTH, show: false },
    yAxis: { type: 'value', min: 0, max: CANVAS_HEIGHT, inverse: true, show: false },
    series: [...bubbleSeries, labelSeries],
  };
};
