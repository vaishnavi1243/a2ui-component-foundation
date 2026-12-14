import { CHART_PALETTE_SIZE } from '../tokens';

/**
 * Per-chart styling that is not a colour token: set by a theme's component overrides (`--a2ui-<chart>-<property>`,
 * falling back to the shared `--a2ui-chart-<property>`). Every field is optional; absent means the chart's own default.
 */
export interface ChartStyleOptions {
  /** CSS length for the drawing area. */
  height?: string;
  maxWidth?: string;
  background?: string;
  gridVisible?: boolean;
  legendPosition?: 'top' | 'bottom' | 'left' | 'right' | 'hidden';
  /** Axis, legend and label text size in pixels. */
  labelSize?: number;
  lineWidth?: number;
  symbolSize?: number;
  /** Bar width as a percentage string ('45%'). */
  barWidth?: string;
}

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
  options?: ChartStyleOptions;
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

const LEGEND_POSITIONS: ReadonlySet<string> = new Set(['top', 'bottom', 'left', 'right', 'hidden']);

/** `BarChart` as `bar-chart`: the namespace a chart's style variables use. */
const kebab = (value: string): string => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

const toNumber = (value: string): number | undefined => {
  const number = Number.parseFloat(value);
  return Number.isFinite(number) ? number : undefined;
};

/**
 * The chart-specific style options in force on `element` for a chart of `kind` (a catalogue component name such as
 * `BarChart`): the kind's own variable first, then the variable shared by every chart.
 */
const readChartOptions = (
  style: CSSStyleDeclaration,
  kind: string | undefined,
): ChartStyleOptions => {
  const read = (property: string): string => {
    const own = kind ? style.getPropertyValue(`--a2ui-${kebab(kind)}-${property}`).trim() : '';
    return own.length > 0 ? own : style.getPropertyValue(`--a2ui-chart-${property}`).trim();
  };
  const options: ChartStyleOptions = {};
  const text = (property: string) => {
    const value = read(property);
    return value.length > 0 ? value : undefined;
  };
  const height = text('height');
  if (height) options.height = height;
  const maxWidth = text('max-width');
  if (maxWidth) options.maxWidth = maxWidth;
  const background = text('background');
  if (background) options.background = background;
  const grid = text('grid-visible');
  if (grid) options.gridVisible = grid === '1';
  const legend = text('legend-position');
  if (legend && LEGEND_POSITIONS.has(legend))
    options.legendPosition = legend as ChartStyleOptions['legendPosition'];
  for (const [property, key] of [
    ['label-size', 'labelSize'],
    ['line-width', 'lineWidth'],
    ['symbol-size', 'symbolSize'],
  ] as const) {
    const value = text(property);
    const number = value === undefined ? undefined : toNumber(value);
    if (number !== undefined) options[key] = number;
  }
  const bar = text('bar-width');
  if (bar) options.barWidth = bar;
  return options;
};

/**
 * Reads the chart tokens that apply to `element`, so a chart inside `data-theme="midnight"` takes midnight's
 * colours even when the page around it uses another theme.
 */
export const readChartTheme = (element: Element, kind?: string): ChartTheme => {
  const style = getComputedStyle(element);
  const options = readChartOptions(style, kind);
  const read = (property: string): string => {
    const own = kind ? style.getPropertyValue(`--a2ui-${kebab(kind)}-${property}`).trim() : '';
    return own.length > 0 ? own : style.getPropertyValue(`--a2ui-chart-${property}`).trim();
  };
  const palette = Array.from(
    { length: CHART_PALETTE_SIZE },
    (_, index) =>
      read(`color${index + 1}`) ||
      readToken(
        style,
        `--chart-${index + 1}`,
        CHART_FALLBACK.palette[index] ?? CHART_FALLBACK.label,
      ),
  );
  return {
    palette,
    gridLine: readToken(style, '--chart-grid', CHART_FALLBACK.gridLine),
    axisLine: readToken(style, '--chart-axis', CHART_FALLBACK.axisLine),
    label: readToken(style, '--chart-label', CHART_FALLBACK.label),
    tooltipBackground:
      read('tooltip-background') ||
      readToken(style, '--chart-tooltip-bg', CHART_FALLBACK.tooltipBackground),
    tooltipText:
      read('tooltip-text') || readToken(style, '--chart-tooltip-fg', CHART_FALLBACK.tooltipText),
    tooltipBorder:
      read('tooltip-border') ||
      readToken(style, '--chart-tooltip-border', CHART_FALLBACK.tooltipBorder),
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
    ...(Object.keys(options).length > 0 ? { options } : {}),
  };
};

/**
 * The theme object in ECharts' own format (what `echarts.init(element, theme)` and `registerTheme` accept):
 * palette, text, axes, grid lines, tooltip and legend all follow the design system.
 */
export const toEChartsTheme = (theme: ChartTheme) => {
  const { options } = theme;
  const size = options?.labelSize === undefined ? {} : { fontSize: options.labelSize };
  const axis = {
    axisLine: { lineStyle: { color: theme.axisLine } },
    axisTick: { lineStyle: { color: theme.axisLine } },
    axisLabel: { color: theme.label, ...size },
    splitLine: {
      lineStyle: { color: theme.gridLine },
      ...(options?.gridVisible === undefined ? {} : { show: options.gridVisible }),
    },
    nameTextStyle: { color: theme.label, ...size },
  };
  // Value labels sit on the page, not on the bar: the theme's label colour with no outline, so they read on any surface.
  const seriesLabel = { label: { color: theme.label, textBorderWidth: 0 } };
  return {
    color: [...theme.palette],
    bar: seriesLabel,
    line: {
      ...seriesLabel,
      ...(options?.lineWidth === undefined ? {} : { lineStyle: { width: options.lineWidth } }),
      ...(options?.symbolSize === undefined ? {} : { symbolSize: options.symbolSize }),
    },
    scatter: seriesLabel,
    pie: seriesLabel,
    heatmap: seriesLabel,
    textStyle: { color: theme.label, fontFamily: theme.fontFamily, ...size },
    categoryAxis: axis,
    valueAxis: axis,
    timeAxis: axis,
    logAxis: axis,
    legend: { textStyle: { color: theme.label, ...size } },
    tooltip: {
      backgroundColor: theme.tooltipBackground,
      borderColor: theme.tooltipBorder,
      textStyle: { color: theme.tooltipText, fontFamily: theme.fontFamily },
    },
  };
};

type OptionObject = Record<string, unknown>;

const isOptionObject = (value: unknown): value is OptionObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const LEGEND_PLACEMENT: Record<string, OptionObject> = {
  top: { top: 0, bottom: 'auto', left: 'center', right: 'auto', orient: 'horizontal' },
  bottom: { top: 'auto', bottom: 0, left: 'center', right: 'auto', orient: 'horizontal' },
  left: { top: 'middle', bottom: 'auto', left: 0, right: 'auto', orient: 'vertical' },
  right: { top: 'middle', bottom: 'auto', left: 'auto', right: 0, orient: 'vertical' },
};

/** Room kept for a legend that is moved to a side or the bottom, so it does not sit on the marks. */
const LEGEND_GRID: Record<string, OptionObject> = {
  top: { top: 32 },
  bottom: { bottom: 36 },
  left: { left: 110 },
  right: { right: 110 },
};

/**
 * Applies the options a chart builder cannot know about to the option it built: legend placement, bar width and
 * line style, where the builder set its own. Only what a theme asked for changes; with no options the option is
 * returned as it came, so a chart that no theme styles is exactly as built.
 */
export const applyChartOptions = <Option>(
  option: Option,
  options: ChartStyleOptions | undefined,
): Option => {
  if (!options || !isOptionObject(option)) return option;
  const result: OptionObject = { ...option };
  const position = options.legendPosition;
  if (position && result.legend !== undefined) {
    const legends = Array.isArray(result.legend) ? result.legend : [result.legend];
    result.legend = legends.map((legend: unknown) =>
      isOptionObject(legend)
        ? position === 'hidden'
          ? { ...legend, show: false }
          : { ...legend, ...LEGEND_PLACEMENT[position] }
        : legend,
    );
    if (position !== 'hidden' && position !== 'top' && isOptionObject(result.grid))
      result.grid = { ...result.grid, ...LEGEND_GRID[position] };
  }
  if (Array.isArray(result.series)) {
    result.series = result.series.map((series: unknown) => {
      if (!isOptionObject(series)) return series;
      if (series.type === 'bar' && options.barWidth)
        return { ...series, barWidth: options.barWidth };
      if (series.type === 'line') {
        return {
          ...series,
          ...(options.lineWidth === undefined
            ? {}
            : {
                lineStyle: {
                  ...(isOptionObject(series.lineStyle) ? series.lineStyle : {}),
                  width: options.lineWidth,
                },
              }),
          ...(options.symbolSize === undefined ? {} : { symbolSize: options.symbolSize }),
        };
      }
      return series;
    });
  }
  return result as Option;
};
