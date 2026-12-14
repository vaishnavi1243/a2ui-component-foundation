import { describe, expect, it } from 'vitest';
import { ComponentType } from '../types';
import { bubbleChartOption, bubbleDiameter } from './bubbleChartOption';
import { bulletChartOption } from './bulletChartOption';
import { bumpChartOption } from './bumpChartOption';
import { radarChartOption } from './radarChartOption';
import { sankeyChartOption } from './sankeyChartOption';
import { sunburstChartOption, sunburstTree } from './sunburstChartOption';
import { barRaceAxisMax, barRaceChartOption } from './barRaceChartOption';
import { youDrawItChartOption, type YouDrawItView } from './youDrawItChartOption';

type Formatter = (item: Record<string, unknown>) => string;
const asRecord = (value: unknown): Record<string, unknown> => value as Record<string, unknown>;
const seriesOf = (option: unknown) =>
  (asRecord(option).series as Array<Record<string, unknown>>) ?? [];

describe('bulletChartOption', () => {
  const part = {
    id: 'b',
    type: ComponentType.BulletChart as const,
    title: 'T',
    unit: 'INR million',
    rows: [
      { label: 'Revenue', actual: '270.50', target: '250', ranges: ['150', '225', '300'] },
      { label: 'Margin', actual: '40.10', target: '45', ranges: ['30', '60'] },
    ],
  };
  const option = bulletChartOption(part);

  it('draws bands widest first, then the actual bar and a target marker per row', () => {
    const names = seriesOf(option).map((series) => series.name);
    expect(names).toEqual(['band-2', 'band-1', 'band-0', 'actual', 'target']);
    expect(seriesOf(option)[2]?.data).toEqual([150, 30]);
    expect(seriesOf(option)[0]?.data).toEqual([300, null]);
  });

  it('prints the given strings in labels and tooltips', () => {
    const [actual, target] = [seriesOf(option)[3], seriesOf(option)[4]];
    const label = asRecord(actual?.label).formatter as Formatter;
    expect(label({ dataIndex: 0 })).toBe('270.50');
    const tooltip = asRecord(asRecord(option).tooltip).formatter as Formatter;
    expect(tooltip({ seriesName: 'target', dataIndex: 1 })).toBe('Margin, Target: 45 INR million');
    expect(tooltip({ seriesName: 'band-1', dataIndex: 0 })).toBe('Revenue: 225 INR million');
    expect(target?.data).toEqual([
      [250, 0],
      [45, 1],
    ]);
  });
});

describe('radarChartOption', () => {
  const part = {
    id: 'r',
    type: ComponentType.RadarChart as const,
    title: 'T',
    unit: 'score',
    axes: [
      { name: 'Cost', max: '10' },
      { name: 'Speed', max: '10.0' },
    ],
    profiles: [{ name: 'Plan', values: ['7.50', '3'] }],
  };
  it('maps axes to indicators and prints given values in the tooltip', () => {
    const option = radarChartOption(part);
    expect(asRecord(option.radar).indicator).toEqual([
      { name: 'Cost', max: 10 },
      { name: 'Speed', max: 10 },
    ]);
    const tooltip = asRecord(option.tooltip).formatter as Formatter;
    expect(tooltip({ dataIndex: 0 })).toBe('Plan<br/>Cost: 7.50 score<br/>Speed: 3 score');
  });
});

describe('bubbleChartOption', () => {
  const part = {
    id: 'x',
    type: ComponentType.BubbleChart as const,
    title: 'T',
    unit: 'INR million',
    xLabel: 'Cost',
    yLabel: 'Revenue',
    sizeLabel: 'Headcount',
    points: [
      { label: 'BU-01', x: '1.10', y: '2.20', size: '400' },
      { label: 'BU-02', x: '3', y: '4', size: '100' },
    ],
  };
  it('scales marks by area from the largest size and prints given strings', () => {
    const series = seriesOf(bubbleChartOption(part)) as Array<{ symbolSize: number }>;
    expect(series[1]?.symbolSize).toBeCloseTo((series[0]?.symbolSize ?? 0) / 2);
    const tooltip = asRecord(asRecord(bubbleChartOption(part)).tooltip).formatter as Formatter;
    expect(tooltip({ seriesIndex: 0 })).toBe(
      'BU-01<br/>Cost: 1.10<br/>Revenue: 2.20<br/>Headcount: 400 INR million',
    );
  });
  it('gives each point its own named series and a legend entry, so every point has its own colour', () => {
    const option = bubbleChartOption(part);
    expect(seriesOf(option).map((series) => (series as { name: string }).name)).toEqual([
      'BU-01',
      'BU-02',
    ]);
    expect(asRecord(option.legend).data).toEqual(['BU-01', 'BU-02']);
  });
  it('gives a non-positive or unreadable size the smallest mark', () => {
    expect(bubbleDiameter('0', 10)).toBe(bubbleDiameter('abc', 10));
  });
});

describe('sankeyChartOption', () => {
  const part = {
    id: 's',
    type: ComponentType.SankeyChart as const,
    title: 'T',
    unit: 'INR million',
    nodes: [
      { id: 'n1', label: 'Revenue' },
      { id: 'n2', label: 'Cost' },
    ],
    links: [{ source: 'n1', target: 'n2', value: '12.50' }],
  };
  it('keys nodes by id, labels them and prints the given link value', () => {
    const option = sankeyChartOption(part);
    const series = seriesOf(option)[0];
    expect(series?.data).toEqual([{ name: 'n1' }, { name: 'n2' }]);
    expect(series?.links).toEqual([{ source: 'n1', target: 'n2', value: 12.5 }]);
    expect((asRecord(series?.label).formatter as Formatter)({ name: 'n2' })).toBe('Cost');
    const tooltip = asRecord(option.tooltip).formatter as Formatter;
    expect(tooltip({ dataType: 'edge', name: '', dataIndex: 0 })).toBe(
      'Revenue → Cost: 12.50 INR million',
    );
  });
});

describe('bumpChartOption', () => {
  const part = {
    id: 'u',
    type: ComponentType.BumpChart as const,
    title: 'T',
    categories: ['Q1', 'Q2'],
    series: [
      { name: 'A', ranks: [1, 3] },
      { name: 'B', ranks: [2, 1] },
    ],
  };
  it('inverts the rank axis with whole ticks and labels line ends', () => {
    const option = bumpChartOption(part);
    expect(asRecord(option.yAxis)).toMatchObject({
      inverse: true,
      min: 1,
      max: 3,
      minInterval: 1,
      interval: 1,
    });
    expect(seriesOf(option)[0]).toMatchObject({
      name: 'A',
      data: [1, 3],
      endLabel: { show: true },
    });
  });
});

describe('sunburstTree', () => {
  const nodes = [
    { id: 'a', parent: null, label: 'All', value: '100.00' },
    { id: 'b', parent: 'a', label: 'North', value: '60.50' },
    { id: 'c', parent: 'a', label: 'South', value: '39.50' },
    { id: 'd', parent: 'b', label: 'City', value: '10' },
    { id: 'e', parent: 'zzz', label: 'Orphan', value: '1' },
  ];
  it('restructures the flat list without maths and keeps unknown parents as roots', () => {
    const tree = sunburstTree(nodes);
    expect(tree.map((tile) => tile.name)).toEqual(['All', 'Orphan']);
    expect(tree[0]?.children?.map((tile) => tile.name)).toEqual(['North', 'South']);
    expect(tree[0]?.children?.[0]?.children?.[0]?.given).toBe('10');
    expect(tree[0]?.given).toBe('100.00');
  });
  it('prints the given string in the tooltip', () => {
    const part = {
      id: 'x',
      type: ComponentType.SunburstChart as const,
      title: 'T',
      unit: 'u',
      nodes,
    };
    const tooltip = asRecord(sunburstChartOption(part).tooltip).formatter as Formatter;
    expect(tooltip({ name: 'North', data: { given: '60.50' } })).toBe('North: 60.50 u');
  });
});

describe('barRaceChartOption', () => {
  const part = {
    id: 'r',
    type: ComponentType.BarRaceChart as const,
    title: 'T',
    unit: 'INR million',
    frames: [
      {
        period: '2024',
        entries: [
          { label: 'A', value: '5.50' },
          { label: 'B', value: '9' },
        ],
      },
      { period: '2025', entries: [{ label: 'A', value: '20.25' }] },
    ],
  };
  it('draws one frame in given order on a scale shared by all frames', () => {
    expect(barRaceAxisMax(part)).toBe(20.25);
    const frame = part.frames[0];
    if (!frame) throw new Error('fixture');
    const option = barRaceChartOption({ unit: part.unit, frame, axisMax: barRaceAxisMax(part) });
    expect(asRecord(option.yAxis).data).toEqual(['A', 'B']);
    expect(asRecord(option.xAxis)).toMatchObject({ min: 0, max: 20.25 });
    expect(seriesOf(option)[0]?.data).toEqual([5.5, 9]);
    const label = asRecord(seriesOf(option)[0]?.label).formatter as Formatter;
    expect(label({ dataIndex: 0 })).toBe('5.50');
    expect(option.animation).toBe(true);
  });
});

describe('youDrawItChartOption', () => {
  const base: YouDrawItView = {
    unit: 'INR million',
    seriesName: 'Revenue',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    shown: ['10.5', '12'],
    estimates: { 2: '13', 3: '' },
    revealFrom: 2,
    revealed: false,
  };
  it('before the reveal draws only given points and the estimates, anchored at the last given point', () => {
    const option = youDrawItChartOption(base);
    const series = seriesOf(option);
    expect(series).toHaveLength(2);
    expect(series[0]?.data).toEqual([10.5, 12, null, null]);
    expect(series[1]?.data).toEqual([null, 12, 13, null]);
  });
  it('after the reveal adds the actual line from the last given point', () => {
    const series = seriesOf(
      youDrawItChartOption({ ...base, revealed: true, shown: ['10.5', '12', '14.1', '15'] }),
    );
    expect(series).toHaveLength(3);
    expect(series[2]?.name).toBe('Actual');
    expect(series[2]?.data).toEqual([null, 12, 14.1, 15]);
  });
});
