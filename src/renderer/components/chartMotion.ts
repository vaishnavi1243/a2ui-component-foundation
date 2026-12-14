/** How long a chart takes to draw itself in when a step shows it. */
export const ENTRANCE_DURATION_MS = 700;

const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The motion settings every story chart spreads into its option: marks grow, draw or sweep in over
 * ENTRANCE_DURATION_MS, and nothing moves for a viewer who prefers reduced motion. Motion never
 * changes a value; it only reveals the marks the option already holds.
 */
export const chartMotion = () =>
  prefersReducedMotion()
    ? ({ animation: false } as const)
    : ({
        animation: true,
        animationDuration: ENTRANCE_DURATION_MS,
        animationEasing: 'cubicOut',
      } as const);
