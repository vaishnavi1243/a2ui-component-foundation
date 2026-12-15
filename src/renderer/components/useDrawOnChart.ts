import { useEffect, useRef, type RefObject } from 'react';
import { strokeEstimates, type DrawPoint } from './drawEstimate';
import { loadedECharts } from './echartsLoader';

interface DrawOptions {
  /** Drawing is on only while the actual values are still hidden. */
  enabled: boolean;
  revealFrom: number;
  length: number;
  /** Called with the estimates a stroke adds so far (category index to decimal string). */
  onStroke: (patch: Record<number, string>) => void;
}

const PRIMARY_BUTTON = 0;

/**
 * Lets the viewer drag across the hidden months of a chart to draw an estimate. Pointer position
 * becomes a category and a value on the chart's own axes (ECharts converts it; nothing is calculated
 * here), and the estimates go to `onStroke`, the same place the typed estimates go. The number inputs
 * remain the keyboard route; the canvas is aria-hidden. Mouse, pen and touch all arrive as pointer events.
 */
export const useDrawOnChart = (canvas: RefObject<HTMLDivElement | null>, options: DrawOptions) => {
  const latest = useRef(options);
  useEffect(() => {
    latest.current = options;
  });
  const { enabled } = options;
  useEffect(() => {
    const element = canvas.current;
    if (!element || !enabled) return undefined;
    let previous: DrawPoint | null = null;
    let furthest = -1;
    let drawing = false;
    const pointOf = (event: PointerEvent): DrawPoint | null => {
      const chart = loadedECharts()?.getInstanceByDom(element);
      if (!chart || chart.isDisposed()) return null;
      const box = element.getBoundingClientRect();
      const pixel = [event.clientX - box.left, event.clientY - box.top];
      // Each estimate changes the chart's data, which remounts it; until the new chart has drawn it has no model
      // to convert against and ECharts throws. That move is skipped; the next one lands on the new chart.
      try {
        const inside = chart.containPixel({ gridIndex: 0 }, pixel);
        if (!inside) return null;
        const converted = chart.convertFromPixel({ gridIndex: 0 }, pixel);
        if (!Array.isArray(converted)) return null;
        const [index, value] = converted as number[];
        if (index === undefined || value === undefined || !Number.isFinite(value)) return null;
        return { at: Math.round(index), value };
      } catch {
        return null;
      }
    };
    const apply = (event: PointerEvent) => {
      const point = pointOf(event);
      // Moving back over months already drawn in this stroke changes nothing, so an unsteady hand
      // or a slide towards the Reveal button never rewrites them.
      if (!point || point.at < furthest) return;
      furthest = point.at;
      const { revealFrom, length, onStroke } = latest.current;
      const patch = strokeEstimates(previous, point, revealFrom, length);
      previous = point;
      if (Object.keys(patch).length > 0) onStroke(patch);
    };
    const start = (event: PointerEvent) => {
      if (event.button !== PRIMARY_BUTTON) return;
      drawing = true;
      previous = null;
      furthest = -1;
      element.setPointerCapture(event.pointerId);
      apply(event);
    };
    const move = (event: PointerEvent) => {
      if (drawing) apply(event);
    };
    const stop = () => {
      drawing = false;
      previous = null;
    };
    element.addEventListener('pointerdown', start);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', stop);
    element.addEventListener('pointercancel', stop);
    return () => {
      element.removeEventListener('pointerdown', start);
      element.removeEventListener('pointermove', move);
      element.removeEventListener('pointerup', stop);
      element.removeEventListener('pointercancel', stop);
    };
  }, [canvas, enabled]);
};
