/** One pointer position on the drawing, as a category index and a value read from the axis. */
export interface DrawPoint {
  at: number;
  value: number;
}

/** Decimal places kept for a drawn estimate; the chart's own figures carry three. */
export const DRAW_DECIMALS = 3;

/** Significant digits kept when rounding axis bounds, so floating-point noise never reaches a label. */
const BOUND_PRECISION = 12;

/** Share of the visible range added above and below it, so there is room to draw past the line. */
const AXIS_PADDING = 0.5;

/**
 * The estimates a pointer move adds: every hidden category from the last position to this one, filled
 * in straight between the two so a fast stroke leaves no gaps. Categories before `revealFrom` are
 * the given points and are never drawn on. Values are decimal strings, like the typed estimates.
 */
export const strokeEstimates = (
  previous: DrawPoint | null,
  next: DrawPoint,
  revealFrom: number,
  length: number,
): Record<number, string> => {
  const last = length - 1;
  const from = previous ?? next;
  const first = Math.min(from.at, next.at);
  const final = Math.max(from.at, next.at);
  const patch: Record<number, string> = {};
  for (let at = first; at <= final; at += 1) {
    if (at < revealFrom || at > last) continue;
    const span = next.at - from.at;
    const share = span === 0 ? 1 : (at - from.at) / span;
    patch[at] = (from.value + (next.value - from.value) * share).toFixed(DRAW_DECIMALS);
  }
  return patch;
};

/**
 * The fixed value-axis range for the drawing: the values the viewer may see, padded on both sides and
 * rounded out to a tidy step, then widened only if an estimate lies outside it. Built from visible values only, so the range never
 * leaks a hidden actual before the reveal, and it stays still while the viewer draws inside it.
 */
export const drawAxisBounds = (
  visible: number[],
  estimates: number[],
): { min: number; max: number } => {
  const lo = Math.min(...visible);
  const hi = Math.max(...visible);
  if (!Number.isFinite(lo) || !Number.isFinite(hi)) return { min: 0, max: 1 };
  const spread = hi - lo || Math.max(Math.abs(hi), 1);
  const step = 10 ** (Math.floor(Math.log10(spread)) - 1);
  const tidy = (value: number) => Number(value.toPrecision(BOUND_PRECISION));
  const min = tidy(Math.floor(Math.min(lo - spread * AXIS_PADDING, ...estimates) / step) * step);
  const max = tidy(Math.ceil(Math.max(hi + spread * AXIS_PADDING, ...estimates) / step) * step);
  return { min, max };
};
