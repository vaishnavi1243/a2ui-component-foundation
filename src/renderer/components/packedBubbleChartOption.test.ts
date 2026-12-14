import { describe, expect, it } from 'vitest';
import { ComponentType, PackedBubbleLayout, type PackedBubbleChartComponent } from '../types';
import { MORPH_DURATION_MS, packedBubbleChartOption } from './packedBubbleChartOption';

const part = (
  layout: PackedBubbleLayout,
  groups = ['North', 'South'],
): PackedBubbleChartComponent => ({
  id: 'p',
  type: ComponentType.PackedBubbleChart,
  title: 'T',
  unit: 'INR million',
  layout,
  sizeLabel: 'Revenue',
  groupLabel: 'Region',
  valueLabel: 'Margin',
  points: groups.map((group, at) => ({
    label: `Unit ${at}`,
    size: `${(at + 1) * 100}.5`,
    group,
    value: `${at + 10}.25`,
  })),
});

type Series = { name: string; data: Array<{ name: string; value: number[] }> };
const seriesOf = (option: unknown) => (option as { series: Series[] }).series;
const tooltipOf = (option: unknown) =>
  (option as { tooltip: { formatter: (item: unknown) => string } }).tooltip.formatter;

type DrawnItem = {
  children: Array<{ type: string; style?: { text: string; fontSize: number; overflow: string } }>;
};
type Draw = (params: unknown, api: unknown) => DrawnItem;

describe('packedBubbleChartOption', () => {
  it('always names a bubble big enough for text, shrinking and truncating a long name instead of hiding it', () => {
    const long = { ...part(PackedBubbleLayout.Grouped, ['North']) };
    long.points = [{ label: 'Manufacturing', size: '10', group: 'North', value: '1' }];
    const draw = (seriesOf(packedBubbleChartOption(long))[0] as unknown as { renderItem: Draw })
      .renderItem;
    const value = [0, 0, 1, 0];
    const api = {
      value: (at: number) => value[at] ?? 0,
      coord: () => [100, 100],
      size: () => [40, 40],
      style: () => ({}),
    };
    // radius 40px: a 72px-wide text area, much narrower than the 13-letter name at the full size.
    const text = draw({}, api).children.find((child) => child.type === 'text');
    expect(text?.style?.text).toBe('Manufacturing');
    expect(text?.style?.fontSize).toBeLessThan(11);
    expect(text?.style?.overflow).toBe('truncate');
    // a bubble too small to hold any text goes without
    const tiny = draw({}, { ...api, size: () => [5, 5] });
    expect(tiny.children.some((child) => child.type === 'text')).toBe(false);
  });

  it('draws one series per group, each with its own legend entry, plus one silent label series', () => {
    const option = packedBubbleChartOption(part(PackedBubbleLayout.Grouped));
    const series = seriesOf(option);
    expect(series.map((each) => each.name)).toEqual(['North', 'South', '']);
    expect(series[0]?.data).toHaveLength(1);
    expect((option as { legend: { data: string[] } }).legend.data).toEqual(['North', 'South']);
  });

  it('shows no legend for a single group', () => {
    const option = packedBubbleChartOption(part(PackedBubbleLayout.Packed, ['Only', 'Only']));
    expect((option as { legend: { show: boolean } }).legend.show).toBe(false);
  });

  it('prints the given strings in the tooltip, and the measure only on the beeswarm', () => {
    const packed = packedBubbleChartOption(part(PackedBubbleLayout.Packed));
    const first = seriesOf(packed)[0]?.data[0]?.value ?? [];
    expect(tooltipOf(packed)({ seriesType: 'custom', value: first })).toBe(
      'Unit 0<br/>Region: North<br/>Revenue: 100.5 INR million',
    );
    const swarm = packedBubbleChartOption(part(PackedBubbleLayout.Beeswarm));
    const swarmFirst = seriesOf(swarm)[0]?.data[0]?.value ?? [];
    expect(tooltipOf(swarm)({ seriesType: 'custom', value: swarmFirst })).toContain(
      'Margin: 10.25',
    );
    expect(tooltipOf(swarm)({ seriesType: 'custom', value: [1, 2] })).toBe('');
  });

  it('draws the first time at once, moves on a later layout and hides the axes', () => {
    const option = packedBubbleChartOption(part(PackedBubbleLayout.Packed)) as {
      animationDuration: number;
      animationDurationUpdate: number;
      xAxis: { show: boolean };
      yAxis: { show: boolean };
    };
    expect(option.animationDuration).toBe(0);
    expect(option.animationDurationUpdate).toBe(MORPH_DURATION_MS);
    expect(option.xAxis.show).toBe(false);
    expect(option.yAxis.show).toBe(false);
  });
});
