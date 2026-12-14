import { CHART_PALETTE_SIZE } from '../tokens';

/** The colours and text a chart needs, resolved from the active design system's tokens. */
export interface ChartTheme {
  /** Categorical series colours, in order. */
  palette: readonly string[];
  gridLine: string;
  axisLine: string;
  label: string;
  tooltipBackground: string;
  tooltipText: string;
  tooltipBorder: string;
  /** Meaning colours: an increase, a decrease and a total (waterfall). */
  positive: string;
  negative: string;
  total: string;
  /** The neutral grey of qualitative bands behind a bullet chart's bar; its depth is set by opacity. */
  band: string;
  /** Text drawn on top of a coloured mark, such as the values inside stacked bars. */
  labelOnFill: string;
  fontFamily: string;
}

/**
 * Used only when a theme omits a token. Every shipped theme defines all of them (a test enforces it), so this is
 * the last resort for a project theme that is still incomplete, never a way to style a chart.
 */
export const CHART_FALLBACK: ChartTheme = {
  palette: [
    '#4f46e5',
    '#0d9488',
    '#d97706',
    '#be185d',
    '#0284c7',
    '#65a30d',
    '#7c3aed',
    '#475569',
    '#ea580c',
  ],
  gridLine: '#d4d4d8',
  axisLine: '#52525b',
  label: '#3f3f46',
  tooltipBackground: '#ffffff',
  tooltipText: '#27272a',
  tooltipBorder: '#a1a1aa',
  positive: '#15803d',
  negative: '#b91c1c',
  total: '#475569',
  band: '#808080',
  labelOnFill: '#ffffff',
  fontFamily: 'sans-serif',
};

const readToken = (style: CSSStyleDeclaration, name: string, fallback: string): string => {
  const value = style.getPropertyValue(name).trim();
  return value.length > 0 ? value : fallback;
};

/**
 * Reads the chart tokens that apply to `element`, so a chart inside `data-theme="midnight"` takes midnight's
 * colours even when the page around it uses another theme.
 */
export const readChartTheme = (element: Element): ChartTheme => {
  const style = getComputedStyle(element);
  const palette = Array.from({ length: CHART_PALETTE_SIZE }, (_, index) =>
    readToken(style, `--chart-${index + 1}`, CHART_FALLBACK.palette[index] ?? CHART_FALLBACK.label),
  );
  return {
    palette,
    gridLine: readToken(style, '--chart-grid', CHART_FALLBACK.gridLine),
    axisLine: readToken(style, '--chart-axis', CHART_FALLBACK.axisLine),
    label: readToken(style, '--chart-label', CHART_FALLBACK.label),
    tooltipBackground: readToken(style, '--chart-tooltip-bg', CHART_FALLBACK.tooltipBackground),
    tooltipText: readToken(style, '--chart-tooltip-fg', CHART_FALLBACK.tooltipText),
    tooltipBorder: readToken(style, '--chart-tooltip-border', CHART_FALLBACK.tooltipBorder),
    positive: readToken(style, '--chart-positive', CHART_FALLBACK.positive),
    negative: readToken(style, '--chart-negative', CHART_FALLBACK.negative),
    total: readToken(style, '--chart-total', CHART_FALLBACK.total),
    band: readToken(style, '--chart-band', CHART_FALLBACK.band),
    labelOnFill: readToken(style, '--chart-label-on-fill', CHART_FALLBACK.labelOnFill),
    fontFamily: readToken(
      style,
      '--chart-font',
      readToken(style, '--font-family-sans', CHART_FALLBACK.fontFamily),
    ),
  };
};

/**
 * The theme object in ECharts' own format (what `echarts.init(element, theme)` and `registerTheme` accept):
 * palette, text, axes, grid lines, tooltip and legend all follow the design system.
 */
export const toEChartsTheme = (theme: ChartTheme) => {
  const axis = {
    axisLine: { lineStyle: { color: theme.axisLine } },
    axisTick: { lineStyle: { color: theme.axisLine } },
    axisLabel: { color: theme.label },
    splitLine: { lineStyle: { color: theme.gridLine } },
    nameTextStyle: { color: theme.label },
  };
  // Value labels sit on the page, not on the bar: the theme's label colour with no outline, so they read on any surface.
  const seriesLabel = { label: { color: theme.label, textBorderWidth: 0 } };
  return {
    color: [...theme.palette],
    bar: seriesLabel,
    line: seriesLabel,
    scatter: seriesLabel,
    pie: seriesLabel,
    heatmap: seriesLabel,
    textStyle: { color: theme.label, fontFamily: theme.fontFamily },
    categoryAxis: axis,
    valueAxis: axis,
    timeAxis: axis,
    logAxis: axis,
    legend: { textStyle: { color: theme.label } },
    tooltip: {
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorder,
      textStyle: { color: theme.tooltipText, fontFamily: theme.fontFamily },
    },
  };
};
