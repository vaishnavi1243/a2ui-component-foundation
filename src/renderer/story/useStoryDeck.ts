import { useCallback, useEffect, useState } from 'react';

/** Keeps an index inside 0..count-1 (0 when there are no steps). */
export const clampIndex = (index: number, count: number): number =>
  count <= 0 ? 0 : Math.min(Math.max(index, 0), count - 1);

/**
 * The position in a story. The stored index is clamped when read, so a step list that gets
 * shorter never leaves the deck pointing past its end; `goTo` clamps too.
 */
export const useStoryPosition = (count: number) => {
  const [stored, setStored] = useState(0);
  const current = clampIndex(stored, count);
  const goTo = useCallback((index: number) => setStored(clampIndex(index, count)), [count]);
  return { current, goTo, atStart: current === 0, atEnd: current >= count - 1 };
};

/**
 * A fade between steps: the stage hides for one frame whenever the step changes, then shows. With
 * reduced motion it is always shown, so nothing waits on an animation.
 */
export const useStageVisible = (current: number, reducedMotion: boolean): boolean => {
  const [shownFor, setShownFor] = useState(current);
  useEffect(() => {
    if (reducedMotion) return undefined;
    const frame = window.requestAnimationFrame(() => setShownFor(current));
    return () => window.cancelAnimationFrame(frame);
  }, [current, reducedMotion]);
  return reducedMotion || shownFor === current;
};

const ACTIVE_BAND = '-40% 0px -55% 0px';

/**
 * In SCROLL mode: which step is under the reading line. Observes the step elements (found by id)
 * and re-observes whenever the step list changes. Without IntersectionObserver it does nothing, so
 * the position then only follows the progress buttons.
 */
export const useScrollSpy = (
  stepIds: string[],
  onActive: (index: number) => void,
  enabled: boolean,
) => {
  const idsKey = stepIds.join('\n');
  useEffect(() => {
    if (!enabled || typeof IntersectionObserver === 'undefined') return undefined;
    const ids = idsKey === '' ? [] : idsKey.split('\n');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const at = ids.indexOf(entry.target.id);
          if (entry.isIntersecting && at >= 0) onActive(at);
        }
      },
      { rootMargin: ACTIVE_BAND },
    );
    for (const id of ids) {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [idsKey, onActive, enabled]);
};
