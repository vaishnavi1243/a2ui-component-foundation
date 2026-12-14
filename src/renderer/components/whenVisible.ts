/** How much of a chart must be on screen before it starts drawing itself in. */
const VISIBLE_RATIO = 0.25;

/**
 * Runs `draw` once, the first time the element is on screen, so a chart's entrance animation is seen
 * where the reader is looking and not played unseen below the fold. Without IntersectionObserver
 * (older browsers, tests) it draws at once, so nothing ever waits on it. Returns the cleanup.
 */
export const whenVisible = (element: Element, draw: () => void): (() => void) => {
  if (typeof IntersectionObserver === 'undefined') {
    draw();
    return () => undefined;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      draw();
    },
    { threshold: VISIBLE_RATIO },
  );
  observer.observe(element);
  return () => observer.disconnect();
};
