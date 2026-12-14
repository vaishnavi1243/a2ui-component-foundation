import { CHART_FALLBACK, type ChartTheme } from '../../theme';
import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import { WaterfallStepKind, type WaterfallChartComponent, type WaterfallStep } from '../types';

const GRID = { left: 16, right: 24, top: 32, bottom: 8, containLabel: true } as const;
const DECIMAL = /^(-?)(\d+)(?:\.(\d+))?$/;
const ARROW_UP = '▲';
const ARROW_DOWN = '▼';

/** Whether a given decimal string is negative, positive or zero, read from its text. */
export const stepSign = (value: string): 'negative' | 'positive' | 'zero' => {
  const match = DECIMAL.exec(value);
  if (!match) return 'zero';
  if (/^0*$/.test(`${match[2]}${match[3] ?? ''}`)) return 'zero';
  return match[1] ? 'negative' : 'positive';
};

/** The label of a step: the given string, led by a sign mark for a CHANGE (never colour alone). */
export const waterfallLabel = (step: WaterfallStep): string => {
  if (step.kind === WaterfallStepKind.Total) return step.value;
  const sign = stepSign(step.value);
  if (sign === 'negative') return `${ARROW_DOWN} ${step.value}`;
  if (sign === 'positive') return `${ARROW_UP} +${step.value}`;
  return step.value;
};

const fractionDigits = (value: string): number => DECIMAL.exec(value)?.[3]?.length ?? 0;

/** A decimal string as an integer count of 10^-scale units; unreadable text counts as zero. */
const scaled = (value: string, scale: number): bigint => {
  const match = DECIMAL.exec(value);
  if (!match) return 0n;
  const digits = `${match[2]}${(match[3] ?? '').padEnd(scale, '0')}`;
  return match[1] ? -BigInt(digits) : BigInt(digits);
};

/** One bar's placement, geometry only: a hidden base, then the visible part above and below zero. */
export interface WaterfallBar {
  base: number;
  above: number;
  below: number;
}

/**
 * Places each step by exact scaled-integer arithmetic: a TOTAL spans zero to its value and resets
 * the running level; a CHANGE spans the running level to level plus its value. The level is used
 * for placement only and is never printed.
 */
export const waterfallBars = (steps: WaterfallStep[]): WaterfallBar[] => {
  const scale = steps.reduce((most, step) => Math.max(most, fractionDigits(step.value)), 0);
  const unit = 10 ** scale;
  const zero = 0n;
  let level = zero;
  return steps.map((step) => {
    const value = scaled(step.value, scale);
    const from = step.kind === WaterfallStepKind.Total ? zero : level;
    const to = step.kind === WaterfallStepKind.Total ? value : level + value;
    level = to;
    const low = from < to ? from : to;
    const high = from < to ? to : from;
    if (low < zero && high > zero)
      return { base: 0, above: Number(high) / unit, below: Number(low) / unit };
    if (low >= zero)
      return { base: Number(low) / unit, above: Number(high - low) / unit, below: 0 };
    return { base: Number(high) / unit, above: 0, below: Number(low - high) / unit };
  });
};

const colourOf = (step: WaterfallStep, theme: ChartTheme): string => {
  if (step.kind === WaterfallStepKind.Total) return theme.total;
  return stepSign(step.value) === 'negative' ? theme.negative : theme.positive;
};

/**
 * The fixed ECharts option for a catalogue WaterfallChart, drawn as stacked bars over a hidden
 * base. Labels and tooltips print the given strings; sign marks and the table carry the direction.
 */
export const waterfallChartOption = (
  part: WaterfallChartComponent,
  theme: ChartTheme = CHART_FALLBACK,
): EChartsCoreOption => {
  const bars = waterfallBars(part.steps);
  const ownsLabel = (bar: WaterfallBar | undefined, side: 'above' | 'below') => {
    if (!bar) return false;
    return side === 'above'
      ? bar.above !== 0 || bar.below === 0
      : bar.above === 0 && bar.below !== 0;
  };
  const visible = (side: 'above' | 'below') => ({
    type: 'bar',
    stack: 'waterfall',
    data: part.steps.map((step, at) => ({
      value: bars[at]?.[side] ?? 0,
      itemStyle: { color: colourOf(step, theme) },
    })),
    label: {
      show: true,
      position: 'top',
      formatter: (item: { dataIndex: number }) => {
        const step = part.steps[item.dataIndex];
        return step && ownsLabel(bars[item.dataIndex], side) ? waterfallLabel(step) : '';
      },
    },
  });
  return {
    ...chartMotion(),
    grid: GRID,
    tooltip: {
      trigger: 'item',
      formatter: (item: { dataIndex: number }) => {
        const step = part.steps[item.dataIndex];
        return step ? `${step.label}: ${waterfallLabel(step)} ${part.unit}` : '';
      },
    },
    xAxis: { type: 'category', data: part.steps.map((step) => step.label) },
    yAxis: { type: 'value', name: part.unit, nameLocation: 'end' },
    series: [
      {
        type: 'bar',
        stack: 'waterfall',
        silent: true,
        itemStyle: { color: 'transparent' },
        data: bars.map((bar) => bar.base),
      },
      visible('above'),
      visible('below'),
    ],
  };
};
