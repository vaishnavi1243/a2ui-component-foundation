import { describe, expect, it } from 'vitest';
import visual from '../../../tests/fixtures/a2ui-v1-visual-forms.json';
import examples from '../../../tests/fixtures/ask-surface-examples.json';
import { ComponentType, type BarChartComponent } from '../types';
import { barChartOption } from './barChartOption';

const chart = examples.answered.components.find(
  (part) => part.type === ComponentType.BarChart,
) as unknown as BarChartComponent;

describe('barChartOption', () => {
  it('plots the given labels and values and prints the given strings', () => {
    const option = barChartOption(chart) as {
      xAxis: { data: string[] };
      series: { data: number[]; label: { formatter: (i: { name: string }) => string } }[];
    };
    expect(option.xAxis.data).toEqual(['BU-01', 'BU-02', 'BU-03']);
    expect(option.series[0]?.data).toEqual([1420.245, 2475.705, 1903.656]);
    expect(option.series[0]?.label.formatter({ name: 'BU-02' })).toBe('2475.705');
  });

  it('adds no total and no series beyond the bars', () => {
    const option = barChartOption(chart) as { series: unknown[] };
    expect(option.series).toHaveLength(1);
  });

  it('draws horizontally, first bar at the top, when the server says so, in the order given', () => {
    const ranked = visual.ranked_horizontal_bar.components[0] as unknown as BarChartComponent;
    const option = barChartOption(ranked) as {
      xAxis: { type: string };
      yAxis: { type: string; inverse: boolean; data: string[] };
      series: {
        data: number[];
        label: { position: string; formatter: (i: { name: string }) => string };
      }[];
    };
    expect(option.xAxis.type).toBe('value');
    expect(option.yAxis).toMatchObject({ type: 'category', inverse: true });
    expect(option.yAxis.data).toEqual(['CC-07', 'CC-02', 'CC-11', 'CC-04']); // not re-sorted here
    expect(option.series[0]?.label.position).toBe('right');
    expect(option.series[0]?.label.formatter({ name: 'CC-02' })).toBe('640.25');
  });

  it('stays vertical when no orientation is given', () => {
    expect((barChartOption(chart) as { xAxis: { type: string } }).xAxis.type).toBe('category');
  });
});
