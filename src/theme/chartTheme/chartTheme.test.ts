import { afterEach, describe, expect, it } from 'vitest';
import { CHART_FALLBACK, readChartTheme, toEChartsTheme } from './chartTheme';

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
