import {
  contrastRatio,
  ensureContrast,
  hexToOklch,
  mixHex,
  oklchToHex,
  readableOn,
  textOn,
  withAlpha,
  withOklch,
} from './color';
import { ColorRole, PanelBackground, type ColorOverrides, type ThemeConfig } from './schema';

export type ResolvedAppearance = 'light' | 'dark';

/** Minimum contrast of text on its surface (WCAG AA) and of a graphic against its surround (WCAG 1.4.11). */
export const TEXT_CONTRAST = 4.5;
export const GRAPHIC_CONTRAST = 3;

const CHART_SIZE = 9;
// Hue offsets from the accent for the categorical chart colours; the eighth slot is a neutral.
const CHART_HUE_STEPS = [0, 150, 40, 270, 330, 200, 95, 0, 60] as const;
const NEUTRAL_SLOT = 7;
const MAX_NEUTRAL_CHROMA = 0.03;

interface StatusDefaults {
  light: string;
  dark: string;
}
const STATUS_DEFAULTS: Record<
  ColorRole.Success | ColorRole.Warning | ColorRole.Error | ColorRole.Info,
  StatusDefaults
> = {
  [ColorRole.Success]: { light: '#15803d', dark: '#22c55e' },
  [ColorRole.Warning]: { light: '#b45309', dark: '#f59e0b' },
  [ColorRole.Error]: { light: '#b91c1c', dark: '#f87171' },
  [ColorRole.Info]: { light: '#0369a1', dark: '#38bdf8' },
};

/** The neutral scale for one appearance, tinted with the neutral colour's hue. */
const neutralScale = (neutral: string, appearance: ResolvedAppearance) => {
  const { h, c } = hexToOklch(neutral);
  const chroma = Math.min(c, MAX_NEUTRAL_CHROMA);
  const at = (l: number, share = 1) => oklchToHex({ l, c: chroma * share, h });
  return appearance === 'light'
    ? {
        background: at(1, 0),
        surface: at(1, 0),
        muted: at(0.965, 0.6),
        border: at(0.9, 0.7),
        input: at(0.82, 0.8),
        text: at(0.2, 0.6),
        textSecondary: at(0.45, 0.8),
      }
    : {
        background: at(0.17, 0.5),
        surface: at(0.21, 0.5),
        muted: at(0.26, 0.5),
        border: at(0.32, 0.6),
        input: at(0.4, 0.6),
        text: at(0.96, 0.15),
        textSecondary: at(0.74, 0.4),
      };
};

/** A status colour as a solid fill that stands out from the surface, and the text that reads on it. */
const statusPair = (base: string, surface: string) => {
  const fill = ensureContrast(base, surface, GRAPHIC_CONTRAST);
  const foreground = readableOn(fill);
  const text = ensureContrast(foreground, fill, TEXT_CONTRAST);
  return { fill, foreground: text };
};

const chartPalette = (
  accent: string,
  appearance: ResolvedAppearance,
  surface: string,
  neutral: string,
): string[] => {
  const { h } = hexToOklch(accent);
  const lightness = appearance === 'light' ? 0.55 : 0.72;
  return CHART_HUE_STEPS.map((step, index) => {
    if (index === 0) return ensureContrast(accent, surface, GRAPHIC_CONTRAST);
    if (index === NEUTRAL_SLOT)
      return ensureContrast(
        withOklch(neutral, { l: lightness, c: 0.02 }),
        surface,
        GRAPHIC_CONTRAST,
      );
    return ensureContrast(
      oklchToHex({ l: lightness, c: 0.14, h: (h + step) % 360 }),
      surface,
      GRAPHIC_CONTRAST,
    );
  }).slice(0, CHART_SIZE);
};

/**
 * Every colour token for one appearance, derived from the accent, the neutral and any role overrides. Related colours
 * move together: a new surface re-derives the muted and border tints, a new accent re-derives its hover tint, ring
 * and foreground, and every foreground is checked against the colour it sits on.
 */
export const generateColorTokens = (
  config: Pick<ThemeConfig, 'accent' | 'neutral' | 'panelBackground'>,
  appearance: ResolvedAppearance,
  overrides: ColorOverrides,
): Record<string, string> => {
  const scale = neutralScale(config.neutral, appearance);
  const background = overrides.background ?? scale.background;
  const surface =
    overrides.surface ??
    (overrides.background ? mixHex(background, scale.surface, 0.6) : scale.surface);
  const text = textOn(background, overrides.text ?? scale.text);
  const cardText = textOn(surface, text);
  const textSecondary = textOn(
    surface,
    overrides.textSecondary ?? mixHex(text, background, 0.35),
    TEXT_CONTRAST,
  );
  const muted =
    overrides.background || overrides.surface ? mixHex(background, text, 0.06) : scale.muted;
  const border =
    overrides.border ?? (overrides.background ? mixHex(background, text, 0.14) : scale.border);
  const input = overrides.border
    ? mixHex(border, text, 0.2)
    : overrides.background
      ? mixHex(background, text, 0.3)
      : scale.input;

  const primary = (() => {
    const fill = ensureContrast(config.accent, background, 1.5);
    const foreground = readableOn(fill);
    return { fill, foreground: ensureContrast(foreground, fill, TEXT_CONTRAST) };
  })();
  const accentTint = mixHex(background, config.accent, appearance === 'light' ? 0.14 : 0.24);
  const ring = ensureContrast(config.accent, background, GRAPHIC_CONTRAST);

  const status = (role: keyof typeof STATUS_DEFAULTS) =>
    statusPair(overrides[role] ?? STATUS_DEFAULTS[role][appearance], surface);
  const success = status(ColorRole.Success);
  const warning = status(ColorRole.Warning);
  const error = status(ColorRole.Error);
  const info = status(ColorRole.Info);

  const palette = chartPalette(config.accent, appearance, surface, config.neutral);
  const translucent = config.panelBackground === PanelBackground.Translucent;
  const panel = (colour: string) => (translucent ? withAlpha(colour, 0.78) : colour);
  const labelOnFill = [palette[0], palette[1], palette[2], palette[3]].every(
    (colour) => contrastRatio('#ffffff', colour ?? '#000000') >= TEXT_CONTRAST,
  )
    ? '#ffffff'
    : readableOn(palette[0] ?? '#000000');
  const shadowStrength = appearance === 'light' ? 0.08 : 0.5;

  const tokens: Record<string, string> = {
    '--background': background,
    '--foreground': text,
    '--card': panel(surface),
    '--card-foreground': cardText,
    '--popover': panel(surface),
    '--popover-foreground': cardText,
    '--muted': muted,
    '--muted-foreground': textSecondary,
    '--border': border,
    '--input': input,
    '--ring': ring,
    '--primary': primary.fill,
    '--primary-foreground': primary.foreground,
    '--secondary': muted,
    '--secondary-foreground': text,
    '--accent': accentTint,
    '--accent-foreground': textOn(accentTint, text),
    '--success': success.fill,
    '--success-foreground': success.foreground,
    '--warning': warning.fill,
    '--warning-foreground': warning.foreground,
    '--danger': error.fill,
    '--danger-foreground': error.foreground,
    '--info': info.fill,
    '--info-foreground': info.foreground,
    '--shadow-sm-value': `0 1px 2px 0 ${withAlpha('#000000', shadowStrength)}`,
    '--shadow-md-value': `0 4px 12px -2px ${withAlpha('#000000', shadowStrength * 1.5)}`,
    '--chart-grid': mixHex(surface, text, appearance === 'light' ? 0.12 : 0.2),
    '--chart-axis': ensureContrast(mixHex(surface, text, 0.55), surface, GRAPHIC_CONTRAST),
    '--chart-label': textOn(surface, mixHex(surface, text, 0.78)),
    '--chart-tooltip-bg': surface,
    '--chart-tooltip-fg': cardText,
    '--chart-tooltip-border': input,
    '--chart-positive': ensureContrast(success.fill, surface, GRAPHIC_CONTRAST),
    '--chart-negative': ensureContrast(error.fill, surface, GRAPHIC_CONTRAST),
    '--chart-total': mixHex(surface, text, 0.55),
    '--chart-band': mixHex(surface, text, 0.4),
    '--chart-label-on-fill': labelOnFill,
  };
  palette.forEach((colour, index) => {
    tokens[`--chart-${index + 1}`] = colour;
  });
  return tokens;
};

/** The contrast pairs a theme must satisfy, for the panel's accessibility report. */
export interface ContrastCheck {
  label: string;
  foreground: string;
  background: string;
  ratio: number;
  minimum: number;
  passes: boolean;
}

/** Checks the text and control pairs of a generated token set against WCAG AA. */
export const checkContrast = (tokens: Record<string, string>): ContrastCheck[] => {
  const pairs: [string, string, string, number][] = [
    ['Text on background', '--foreground', '--background', TEXT_CONTRAST],
    ['Secondary text on background', '--muted-foreground', '--background', TEXT_CONTRAST],
    ['Text on button', '--primary-foreground', '--primary', TEXT_CONTRAST],
    ['Success text', '--success-foreground', '--success', TEXT_CONTRAST],
    ['Warning text', '--warning-foreground', '--warning', TEXT_CONTRAST],
    ['Error text', '--danger-foreground', '--danger', TEXT_CONTRAST],
    ['Information text', '--info-foreground', '--info', TEXT_CONTRAST],
    ['Focus ring on background', '--ring', '--background', GRAPHIC_CONTRAST],
  ];
  return pairs.flatMap(([label, fg, bg, minimum]) => {
    const foreground = tokens[fg];
    const background = tokens[bg];
    if (!foreground || !background || !foreground.startsWith('#') || !background.startsWith('#'))
      return [];
    const ratio = contrastRatio(foreground, background);
    return [{ label, foreground, background, ratio, minimum, passes: ratio >= minimum }];
  });
};
