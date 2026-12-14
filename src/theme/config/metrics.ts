import {
  BodyWeight,
  FontFamilyKey,
  HeadingScale,
  HeadingWeight,
  LineHeightStep,
  RadiusStep,
  type ThemeConfig,
} from './schema';

const BASE_FONT_PX = 14;
const PERCENT = 100;

/** Corner radius of containers (`--radius`) and of controls (`--radius-control`) for each step. */
const RADII: Record<RadiusStep, { container: string; control: string }> = {
  [RadiusStep.None]: { container: '0px', control: '0px' },
  [RadiusStep.Small]: { container: '0.25rem', control: '0.25rem' },
  [RadiusStep.Medium]: { container: '0.5rem', control: '0.375rem' },
  [RadiusStep.Large]: { container: '0.75rem', control: '0.625rem' },
  // Full rounds containers generously but turns controls into pills; a card is never a pill.
  [RadiusStep.Full]: { container: '1.25rem', control: '9999px' },
};

const FONT_STACKS: Record<FontFamilyKey, string> = {
  [FontFamilyKey.Sans]: "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif",
  [FontFamilyKey.Serif]: "ui-serif, Georgia, Cambria, 'Times New Roman', serif",
  [FontFamilyKey.Mono]: "ui-monospace, 'SF Mono', Menlo, Consolas, monospace",
};

/** Tailwind's type scale: size in rem and line height as a ratio. `heading` steps follow the heading scale. */
const MONO_STACK = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const BASE_DURATION = '150ms';

const TEXT_STEPS: Record<string, { size: number; lineHeight: number; heading: boolean }> = {
  xs: { size: 0.75, lineHeight: 1 / 0.75, heading: false },
  sm: { size: 0.875, lineHeight: 1.25 / 0.875, heading: false },
  base: { size: 1, lineHeight: 1.5, heading: false },
  lg: { size: 1.125, lineHeight: 1.75 / 1.125, heading: true },
  xl: { size: 1.25, lineHeight: 1.75 / 1.25, heading: true },
  '2xl': { size: 1.5, lineHeight: 2 / 1.5, heading: true },
  '3xl': { size: 1.875, lineHeight: 2.25 / 1.875, heading: true },
  '4xl': { size: 2.25, lineHeight: 2.5 / 2.25, heading: true },
};

const HEADING_FACTORS: Record<HeadingScale, number> = {
  [HeadingScale.Compact]: 0.92,
  [HeadingScale.Default]: 1,
  [HeadingScale.Large]: 1.12,
};
const LINE_HEIGHT_FACTORS: Record<LineHeightStep, number> = {
  [LineHeightStep.Tight]: 0.92,
  [LineHeightStep.Normal]: 1,
  [LineHeightStep.Relaxed]: 1.12,
};
const BODY_WEIGHTS: Record<BodyWeight, string> = {
  [BodyWeight.Regular]: '400',
  [BodyWeight.Medium]: '500',
};
const HEADING_WEIGHTS: Record<HeadingWeight, string> = {
  [HeadingWeight.Medium]: '500',
  [HeadingWeight.Semibold]: '600',
  [HeadingWeight.Bold]: '700',
};

const round = (value: number): string => String(Math.round(value * 10000) / 10000);

/**
 * Shape, scale and type as tokens. Scaling and base size multiply the spacing unit and every type step (so padding,
 * control heights, gaps and text grow together, with no browser zoom or transform); the heading scale multiplies
 * only the larger steps. Components read Tailwind's own variables (`--spacing`, `--text-*`), which these override
 * for the subtree the theme is applied to.
 */
export const generateMetricTokens = (
  config: Pick<ThemeConfig, 'radius' | 'scaling' | 'typography'>,
): Record<string, string> => {
  const { typography } = config;
  const scale = config.scaling / PERCENT;
  const textScale = scale * (typography.baseSize / BASE_FONT_PX);
  const headingFactor = HEADING_FACTORS[typography.headingScale];
  const lineFactor = LINE_HEIGHT_FACTORS[typography.lineHeight];
  const stack = FONT_STACKS[typography.fontFamily];
  const tokens: Record<string, string> = {
    '--radius': RADII[config.radius].container,
    '--radius-control': RADII[config.radius].control,
    '--spacing': `${round(0.25 * scale)}rem`,
    '--a2ui-scale': round(scale),
    '--font-family-sans': stack,
    '--font-family-mono': MONO_STACK,
    '--duration-base': BASE_DURATION,
    '--chart-font': stack,
    '--font-weight-normal': BODY_WEIGHTS[typography.bodyWeight],
    '--font-weight-semibold': HEADING_WEIGHTS[typography.headingWeight],
  };
  for (const [step, { size, lineHeight, heading }] of Object.entries(TEXT_STEPS)) {
    const factor = textScale * (heading ? headingFactor : 1);
    tokens[`--text-${step}`] = `${round(size * factor)}rem`;
    tokens[`--text-${step}--line-height`] = round(lineHeight * lineFactor);
  }
  return tokens;
};

/** Properties set on the themed element itself (not tokens): its text and surface follow the theme. */
export const generateRootStyle = (
  typography: ThemeConfig['typography'],
): Record<string, string> => ({
  'background-color': 'var(--background)',
  color: 'var(--foreground)',
  'font-family': 'var(--font-family-sans)',
  'font-size': 'var(--text-sm)',
  'font-weight': BODY_WEIGHTS[typography.bodyWeight],
  'line-height': 'var(--text-sm--line-height)',
});
