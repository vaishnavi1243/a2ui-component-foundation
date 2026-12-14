/** Number of categorical chart colours every theme defines (`--chart-1` to `--chart-9`). */
export const CHART_PALETTE_SIZE = 9;

const CHART_COLOUR_TOKENS = Array.from(
  { length: CHART_PALETTE_SIZE },
  (_, index) => `--chart-${index + 1}`,
);

/** Tokens that describe the surfaces, text and borders of every component. */
export const SURFACE_TOKENS = [
  '--background',
  '--foreground',
  '--card',
  '--card-foreground',
  '--popover',
  '--popover-foreground',
  '--muted',
  '--muted-foreground',
  '--border',
  '--input',
  '--ring',
] as const;

/** Brand and emphasis colours. */
export const BRAND_TOKENS = [
  '--primary',
  '--primary-foreground',
  '--secondary',
  '--secondary-foreground',
  '--accent',
  '--accent-foreground',
] as const;

/** Semantic status colours, each with the colour of text drawn on it. */
export const STATUS_TOKENS = [
  '--success',
  '--success-foreground',
  '--warning',
  '--warning-foreground',
  '--danger',
  '--danger-foreground',
  '--info',
  '--info-foreground',
] as const;

/** Shape, depth, type and motion. */
export const STYLE_TOKENS = [
  '--radius',
  '--shadow-sm-value',
  '--shadow-md-value',
  '--font-family-sans',
  '--font-family-mono',
  '--duration-base',
] as const;

/** Chart palette, grid, axis, label, tooltip and the three meaning colours of a waterfall. */
export const CHART_TOKENS = [
  ...CHART_COLOUR_TOKENS,
  '--chart-grid',
  '--chart-axis',
  '--chart-label',
  '--chart-tooltip-bg',
  '--chart-tooltip-fg',
  '--chart-tooltip-border',
  '--chart-positive',
  '--chart-negative',
  '--chart-total',
  '--chart-band',
  '--chart-label-on-fill',
] as const;

/**
 * Every token a design system must define. A theme file that omits one is incomplete: the theme test fails, so
 * a component never meets a missing token in a shipped theme.
 */
export const REQUIRED_THEME_TOKENS: readonly string[] = [
  ...SURFACE_TOKENS,
  ...BRAND_TOKENS,
  ...STATUS_TOKENS,
  ...STYLE_TOKENS,
  ...CHART_TOKENS,
];
