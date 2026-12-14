/**
 * Colour maths for the theme engine: hex parsing, WCAG contrast, and OKLCH (a perceptual space, so that "a bit lighter"
 * or "a different hue at the same lightness" behaves the same for every accent). Pure functions, no DOM.
 */
export interface Rgb {
  r: number;
  g: number;
  b: number;
}

export interface Oklch {
  /** Lightness, 0 (black) to 1 (white). */
  l: number;
  /** Chroma, 0 (grey) to about 0.4. */
  c: number;
  /** Hue in degrees, 0 to 360. */
  h: number;
}

const HEX_PATTERN = /^#([0-9a-f]{6})$/i;
const BYTE_MAX = 255;
const CONTRAST_STEP = 0.01;
const FULL_TURN = 360;

/** Whether `value` is a six-digit hex colour (`#rrggbb`). */
export const isHexColor = (value: unknown): value is string =>
  typeof value === 'string' && HEX_PATTERN.test(value);

export const hexToRgb = (hex: string): Rgb => {
  const digits = HEX_PATTERN.exec(hex)?.[1] ?? '000000';
  return {
    r: Number.parseInt(digits.slice(0, 2), 16),
    g: Number.parseInt(digits.slice(2, 4), 16),
    b: Number.parseInt(digits.slice(4, 6), 16),
  };
};

const byteToHex = (value: number): string =>
  Math.round(Math.min(BYTE_MAX, Math.max(0, value)))
    .toString(16)
    .padStart(2, '0');

export const rgbToHex = ({ r, g, b }: Rgb): string =>
  `#${byteToHex(r)}${byteToHex(g)}${byteToHex(b)}`;

const toLinear = (channel: number): number => {
  const value = channel / BYTE_MAX;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
};

const fromLinear = (value: number): number => {
  const clamped = Math.min(1, Math.max(0, value));
  return (clamped <= 0.0031308 ? clamped * 12.92 : 1.055 * clamped ** (1 / 2.4) - 0.055) * BYTE_MAX;
};

/** WCAG relative luminance of a hex colour. */
export const luminance = (hex: string): number => {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
};

/** WCAG contrast ratio between two hex colours, 1 (none) to 21 (black on white). */
export const contrastRatio = (a: string, b: string): number => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
};

export const hexToOklch = (hex: string): Oklch => {
  const { r, g, b } = hexToRgb(hex);
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)];
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bb);
  const hue = chroma < 1e-4 ? 0 : ((Math.atan2(bb, a) * 180) / Math.PI + FULL_TURN) % FULL_TURN;
  return { l: lightness, c: chroma, h: hue };
};

const oklchToLinear = ({ l, c, h }: Oklch): [number, number, number] => {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const lp = (l + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const mp = (l - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const sp = (l - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * lp - 3.3077115913 * mp + 0.2309699292 * sp,
    -1.2684380046 * lp + 2.6097574011 * mp - 0.3413193965 * sp,
    -0.0041960863 * lp - 0.7034186147 * mp + 1.707614701 * sp,
  ];
};

const inGamut = (channels: readonly number[]): boolean =>
  channels.every((value) => value >= -0.0005 && value <= 1.0005);

/** An OKLCH colour as hex. A colour outside the screen's range keeps its lightness and hue and loses chroma until it fits. */
export const oklchToHex = (colour: Oklch): string => {
  const lightness = Math.min(1, Math.max(0, colour.l));
  let chroma = Math.max(0, colour.c);
  let channels = oklchToLinear({ l: lightness, c: chroma, h: colour.h });
  while (!inGamut(channels) && chroma > 0) {
    chroma = Math.max(0, chroma - 0.004);
    channels = oklchToLinear({ l: lightness, c: chroma, h: colour.h });
  }
  const [r, g, b] = channels.map(fromLinear);
  return rgbToHex({ r: r ?? 0, g: g ?? 0, b: b ?? 0 });
};

/** `base` with some of its OKLCH parts replaced. */
export const withOklch = (base: string, parts: Partial<Oklch>): string =>
  oklchToHex({ ...hexToOklch(base), ...parts });

/** The colour a fraction `amount` of the way from `from` to `to`, mixed in OKLCH lightness and chroma (hue from the nearer end). */
export const mixHex = (from: string, to: string, amount: number): string => {
  const a = hexToOklch(from);
  const b = hexToOklch(to);
  const useTo = a.c < 0.01 || (b.c >= 0.01 && amount >= 0.5);
  return oklchToHex({
    l: a.l + (b.l - a.l) * amount,
    c: a.c + (b.c - a.c) * amount,
    h: useTo ? b.h : a.h,
  });
};

/**
 * `colour` moved lighter or darker (whichever direction increases contrast) until it reaches `minimum` against
 * `background`, keeping its hue and as much chroma as fits. Returns it unchanged when it already passes.
 */
export const ensureContrast = (colour: string, background: string, minimum: number): string => {
  if (contrastRatio(colour, background) >= minimum) return colour;
  const start = hexToOklch(colour);
  const towardsLight = luminance(background) < 0.4;
  let candidate = colour;
  for (let lightness = start.l; lightness >= 0 && lightness <= 1;) {
    lightness += towardsLight ? CONTRAST_STEP : -CONTRAST_STEP;
    candidate = oklchToHex({ ...start, l: lightness });
    if (contrastRatio(candidate, background) >= minimum) return candidate;
  }
  return towardsLight ? '#ffffff' : '#000000';
};

/** Black or white, whichever reads better on `background`. */
export const readableOn = (background: string): string =>
  contrastRatio('#ffffff', background) >= contrastRatio('#000000', background)
    ? '#ffffff'
    : '#000000';

/** The text colour for `background`: `preferred` when it passes `minimum`, else nudged until it does. */
export const textOn = (background: string, preferred: string, minimum = 4.5): string =>
  ensureContrast(preferred, background, minimum);

/** `hex` as an `rgb(r g b / alpha)` CSS colour. */
export const withAlpha = (hex: string, alpha: number): string => {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${r} ${g} ${b} / ${alpha})`;
};
