import { afterEach, describe, expect, it } from 'vitest';
import { CHART_FALLBACK, applyChartOptions, readChartTheme, toEChartsTheme } from './chartTheme';

const themed = (tokens: Record<string, string>) => {
  const element = document.createElement('div');
  for (const [name, value] of Object.entries(tokens)) element.style.setProperty(name, value);
  document.body.append(element);
  return element;
};

describe('readChartTheme', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('draws chart text in --chart-font when a theme sets one, else in the page font', () => {
    expect(readChartTheme(themed({ '--font-family-sans': 'Inter' })).fontFamily).toBe('Inter');
    expect(
      readChartTheme(themed({ '--font-family-sans': 'Inter', '--chart-font': 'sans-serif' }))
        .fontFamily,
    ).toBe('sans-serif');
  });

  it('reads the palette, axes, tooltip and meaning colours from the element', () => {
    const element = themed({
      '--chart-1': '#111111',
      '--chart-2': '#222222',
      '--chart-grid': '#aaaaaa',
      '--chart-axis': '#bbbbbb',
      '--chart-label': '#cccccc',
      '--chart-tooltip-bg': '#dddddd',
      '--chart-tooltip-fg': '#eeeeee',
      '--chart-tooltip-border': '#999999',
      '--chart-positive': '#00ff00',
      '--chart-negative': '#ff0000',
      '--chart-total': '#0000ff',
      '--font-family-sans': 'Inter',
    });
    const theme = readChartTheme(element);
    expect(theme.palette.slice(0, 2)).toEqual(['#111111', '#222222']);
    expect(theme).toMatchObject({
      gridLine: '#aaaaaa',
      axisLine: '#bbbbbb',
      label: '#cccccc',
      tooltipBackground: '#dddddd',
      tooltipText: '#eeeeee',
      tooltipBorder: '#999999',
      positive: '#00ff00',
      negative: '#ff0000',
      total: '#0000ff',
      fontFamily: 'Inter',
    });
  });

  it('keeps a full palette by falling back for any token a theme leaves out', () => {
    const theme = readChartTheme(themed({ '--chart-1': '#123456' }));
    expect(theme.palette).toHaveLength(CHART_FALLBACK.palette.length);
    expect(theme.palette[0]).toBe('#123456');
    expect(theme.palette[1]).toBe(CHART_FALLBACK.palette[1]);
    expect(theme.gridLine).toBe(CHART_FALLBACK.gridLine);
  });

  it('follows a subtree theme: a child with its own tokens differs from its parent', () => {
    const parent = themed({ '--chart-1': '#aa0000' });
    const child = document.createElement('div');
    child.style.setProperty('--chart-1', '#0000aa');
    parent.append(child);
    expect(readChartTheme(parent).palette[0]).toBe('#aa0000');
    expect(readChartTheme(child).palette[0]).toBe('#0000aa');
  });
});

describe('toEChartsTheme', () => {
  it('puts every colour the chart draws on the theme, so no chart names one itself', () => {
    const theme = toEChartsTheme({
      ...CHART_FALLBACK,
      palette: ['#1', '#2'],
      gridLine: 'grid',
      axisLine: 'axis',
      label: 'label',
      tooltipBackground: 'tipbg',
      tooltipText: 'tiptext',
      tooltipBorder: 'tipborder',
      fontFamily: 'Font',
    });
    expect(theme.color).toEqual(['#1', '#2']);
    expect(theme.valueAxis.splitLine.lineStyle.color).toBe('grid');
    expect(theme.categoryAxis.axisLine.lineStyle.color).toBe('axis');
    expect(theme.categoryAxis.axisLabel.color).toBe('label');
    expect(theme.legend.textStyle.color).toBe('label');
    expect(theme.tooltip).toMatchObject({ backgroundColor: 'tipbg', borderColor: 'tipborder' });
    expect(theme.textStyle).toEqual({ color: 'label', fontFamily: 'Font' });
  });
});

describe('chart style options', () => {
  afterEach(() => {
    document.body.replaceChildren();
  });

  it('reads a chart own variables first, then the shared ones, and nothing when none are set', () => {
    expect(readChartTheme(themed({}), 'BarChart').options).toBeUndefined();
    const element = themed({
      '--a2ui-chart-grid-visible': '0',
      '--a2ui-chart-label-size': '12px',
      '--a2ui-bar-chart-bar-width': '40%',
      '--a2ui-bar-chart-label-size': '10px',
      '--a2ui-bar-chart-color1': '#ff0000',
      '--a2ui-bar-chart-legend-position': 'sideways',
    });
    const bar = readChartTheme(element, 'BarChart');
    expect(bar.options).toEqual({ gridVisible: false, labelSize: 10, barWidth: '40%' });
    expect(bar.palette[0]).toBe('#ff0000');
    expect(readChartTheme(element, 'LineChart').options).toEqual({
      gridVisible: false,
      labelSize: 12,
    });
    expect(readChartTheme(element, 'LineChart').palette[0]).not.toBe('#ff0000');
  });

  it('maps grid, label size, line width and point size into the ECharts theme', () => {
    const theme = toEChartsTheme({
      ...CHART_FALLBACK,
      options: { gridVisible: false, labelSize: 11, lineWidth: 4, symbolSize: 9 },
    });
    expect(theme.valueAxis.splitLine.show).toBe(false);
    expect(theme.categoryAxis.axisLabel.fontSize).toBe(11);
    expect(theme.textStyle.fontSize).toBe(11);
    expect(theme.line).toMatchObject({ lineStyle: { width: 4 }, symbolSize: 9 });
  });

  it('moves, resizes and hides what the builder drew, and leaves an unthemed chart exactly as built', () => {
    const built = {
      legend: { top: 0, data: ['a'] },
      grid: { left: 8 },
      series: [
        { type: 'bar', barWidth: '45%' },
        { type: 'line', lineStyle: { type: 'dashed' } },
        { type: 'pie' },
      ],
    };
    expect(applyChartOptions(built, undefined)).toBe(built);
    const moved = applyChartOptions(built, {
      legendPosition: 'bottom',
      barWidth: '70%',
      lineWidth: 5,
      symbolSize: 10,
    });
    expect(moved.legend).toEqual([
      expect.objectContaining({ bottom: 0, top: 'auto', data: ['a'] }),
    ]);
    expect(moved.grid).toMatchObject({ left: 8, bottom: 36 });
    expect(moved.series[0]).toMatchObject({ barWidth: '70%' });
    expect(moved.series[1]).toMatchObject({
      lineStyle: { type: 'dashed', width: 5 },
      symbolSize: 10,
    });
    expect(moved.series[2]).toEqual({ type: 'pie' });
    expect(applyChartOptions(built, { legendPosition: 'hidden' }).legend).toEqual([
      expect.objectContaining({ show: false }),
    ]);
    expect(built.series[0]).toEqual({ type: 'bar', barWidth: '45%' });
  });
});
