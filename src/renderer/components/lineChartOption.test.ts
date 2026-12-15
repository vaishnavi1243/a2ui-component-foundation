import { describe, expect, it } from 'vitest';
import visual from '../../../tests/fixtures/a2ui-v1-visual-forms.json';
import examples from '../../../tests/fixtures/ask-surface-examples.json';
import { ComponentType, type LineChartComponent } from '../types';
import { lineChartOption } from './lineChartOption';

const chart = examples.monthly.components.find(
  (part) => part.type === ComponentType.LineChart,
) as unknown as LineChartComponent;

type Option = {
  xAxis: { data: string[] };
  series: { name: string; data: number[]; type: string }[];
  tooltip: { formatter: (item: { seriesName: string; name: string }) => string };
};

describe('lineChartOption', () => {
  it('plots one line per business unit over the twelve periods', () => {
    const option = lineChartOption(chart) as Option;
    expect(option.xAxis.data).toHaveLength(12);
    expect(option.series.map((series) => series.name)).toEqual(['BU-01', 'BU-02', 'BU-03']);
    expect(
      option.series.every((series) => series.type === 'line' && series.data.length === 12),
    ).toBe(true);
    expect(option.series[0]?.data[0]).toBe(106.653);
  });

  it('prints the original decimal string in every tooltip, never the plotted number', () => {
    const option = lineChartOption(chart) as Option;
    const first = chart.series[0]!;
    const category = chart.categories[0]!;
    expect(option.tooltip.formatter({ seriesName: first.name, name: category })).toBe(
      `${first.name}, ${category}: ${first.points[0]} INR million`,
    );
  });

  it('adds no series beyond the given ones', () => {
    expect((lineChartOption(chart) as Option).series).toHaveLength(chart.series.length);
  });

  it('draws several lines and one labelled reference line, printing the given strings', () => {
    const part = visual.multi_line_with_target.components[0] as unknown as LineChartComponent;
    const option = lineChartOption(part) as unknown as {
      series: {
        name: string;
        markLine?: { data: { yAxis: number }[]; label: { formatter: () => string } };
      }[];
    };
    expect(option.series.map((line) => line.name)).toEqual(['BU-01', 'BU-02']);
    expect(option.series[0]?.markLine?.data).toEqual([{ yAxis: 20 }]);
    expect(option.series[0]?.markLine?.label.formatter()).toBe('Plan: 20');
    expect(option.series[1]?.markLine).toBeUndefined(); // drawn once
  });

  it('has no reference line when none is given', () => {
    const option = lineChartOption(chart) as unknown as { series: { markLine?: unknown }[] };
    expect(option.series.every((line) => line.markLine === undefined)).toBe(true);
  });

  it('widens the value axis to take in a target that lies beyond every point', () => {
    const option = lineChartOption({
      ...chart,
      series: [{ name: 'Actual', points: ['2', '0.9', '1.3'] }],
      categories: ['Apr', 'May', 'Jun'],
      target: { label: 'Plan', value: '2.5' },
    }) as unknown as {
      yAxis: { min: (range: { min: number }) => number; max: (range: { max: number }) => number };
    };
    expect(option.yAxis.max({ max: 2 })).toBe(2.5);
    expect(option.yAxis.min({ min: 0.9 })).toBe(0.9);
    expect(
      (lineChartOption(chart) as unknown as { yAxis: { max?: unknown } }).yAxis.max,
    ).toBeUndefined();
  });
});
