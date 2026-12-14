import { describe, expect, it } from 'vitest';
import { CHART_FALLBACK } from '../../theme';
import { ComponentType, WaterfallStepKind, type WaterfallChartComponent } from '../types';
import { waterfallChartOption } from './waterfallChartOption';

const part: WaterfallChartComponent = {
  id: 'bridge',
  type: ComponentType.WaterfallChart,
  title: 'Revenue bridge',
  unit: 'INR million',
  steps: [
    { label: 'Start', value: '100', kind: WaterfallStepKind.Total },
    { label: 'Up', value: '20', kind: WaterfallStepKind.Change },
    { label: 'Down', value: '-30', kind: WaterfallStepKind.Change },
  ],
} as WaterfallChartComponent;

const barColours = (option: unknown): string[] => {
  const series = (
    option as { series: { itemStyle?: unknown; data: { itemStyle?: { color?: string } }[] }[] }
  ).series;
  return series.flatMap((s) => s.data.map((d) => d.itemStyle?.color ?? '')).filter(Boolean);
};

describe('waterfall colours', () => {
  it('come from the theme it is given, so another design system recolours the bridge', () => {
    const theme = { ...CHART_FALLBACK, total: '#010101', positive: '#020202', negative: '#030303' };
    expect(barColours(waterfallChartOption(part, theme))).toEqual(
      expect.arrayContaining(['#010101', '#020202', '#030303']),
    );
  });

  it('use the neutral fallback only when no theme is given', () => {
    expect(barColours(waterfallChartOption(part))).toContain(CHART_FALLBACK.positive);
  });
});
