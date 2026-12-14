import type { ChartTheme } from '../../theme';
import type { EChartsCoreOption } from 'echarts/core';
import type { PackedBubbleChartComponent, PackedBubbleLayout } from '../types';
import { packedBubbleChartOption } from './packedBubbleChartOption';

/** What a chart hands to `useChart` so it can start from where the previous step's chart ended. */
export interface MorphBinding {
  /** The option for the layout the previous step ended on, or undefined when there is nothing to move from. */
  from: (theme: ChartTheme) => EChartsCoreOption | undefined;
  /** Called once the chart has settled on its layout, so the next step's chart knows where to start. */
  remember: () => void;
}

const lastLayouts = new Map<string, PackedBubbleLayout>();

/**
 * Two steps show the same bubbles when they have the same title and the same points; the layout is
 * the only thing that differs. The key is built from the given strings only.
 */
export const morphKey = (part: PackedBubbleChartComponent): string =>
  JSON.stringify([part.title, part.groupLabel, part.valueLabel, part.points]);

/** The layout the last chart of these bubbles settled on. */
export const lastLayout = (key: string): PackedBubbleLayout | undefined => lastLayouts.get(key);

/** Forget a recorded layout (used by tests). */
export const forgetLayout = (key: string): void => {
  lastLayouts.delete(key);
};

export const rememberLayout = (key: string, layout: PackedBubbleLayout): void => {
  lastLayouts.set(key, layout);
};

const prefersReducedMotion = (): boolean =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * The binding for one packed bubble chart. The chart is first drawn in the previous step's layout and
 * then set to its own, so ECharts moves every bubble between the two (the steps share their points,
 * so a bubble is the same in both). Nothing moves for the first chart of a story, for a different
 * set of bubbles, or when the viewer prefers reduced motion.
 */
export const packedBubbleMorph = (part: PackedBubbleChartComponent): MorphBinding => {
  const key = morphKey(part);
  return {
    from: (theme) => {
      const previous = lastLayout(key);
      if (previous === undefined || previous === part.layout || prefersReducedMotion())
        return undefined;
      return packedBubbleChartOption({ ...part, layout: previous }, theme);
    },
    remember: () => rememberLayout(key, part.layout),
  };
};
