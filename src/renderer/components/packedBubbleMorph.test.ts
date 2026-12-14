import { CHART_FALLBACK } from '../../theme';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ComponentType, PackedBubbleLayout, type PackedBubbleChartComponent } from '../types';
import {
  forgetLayout,
  morphKey,
  packedBubbleMorph,
  rememberLayout,
  lastLayout,
} from './packedBubbleMorph';

const part = (layout: PackedBubbleLayout, size = '10'): PackedBubbleChartComponent => ({
  id: 'p',
  type: ComponentType.PackedBubbleChart,
  title: 'T',
  unit: 'U',
  layout,
  sizeLabel: 'S',
  groupLabel: 'G',
  valueLabel: 'V',
  points: [{ label: 'A', size, group: 'g', value: '1' }],
});

const stubMotion = (reduce: boolean) =>
  vi.stubGlobal('matchMedia', () => ({
    matches: reduce,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
  }));

afterEach(() => {
  vi.unstubAllGlobals();
  forgetLayout(morphKey(part(PackedBubbleLayout.Packed)));
  forgetLayout(morphKey(part(PackedBubbleLayout.Packed, '99')));
  forgetLayout('k');
});

describe('packedBubbleMorph', () => {
  it('has nothing to move from for the first chart of a story', () => {
    stubMotion(false);
    expect(packedBubbleMorph(part(PackedBubbleLayout.Packed)).from(CHART_FALLBACK)).toBeUndefined();
  });

  it('starts from the layout the previous chart settled on, also after a remount', () => {
    stubMotion(false);
    const first = packedBubbleMorph(part(PackedBubbleLayout.Packed));
    first.remember();
    const second = packedBubbleMorph(part(PackedBubbleLayout.Grouped));
    expect(second.from(CHART_FALLBACK)).toBeDefined();
    expect(second.from(CHART_FALLBACK)).toBeDefined();
  });

  it('does not move when the layout did not change or the viewer prefers reduced motion', () => {
    stubMotion(false);
    packedBubbleMorph(part(PackedBubbleLayout.Packed)).remember();
    expect(packedBubbleMorph(part(PackedBubbleLayout.Packed)).from(CHART_FALLBACK)).toBeUndefined();
    stubMotion(true);
    packedBubbleMorph(part(PackedBubbleLayout.Packed)).remember();
    expect(
      packedBubbleMorph(part(PackedBubbleLayout.Beeswarm)).from(CHART_FALLBACK),
    ).toBeUndefined();
  });

  it('only connects charts that show the same bubbles', () => {
    stubMotion(false);
    packedBubbleMorph(part(PackedBubbleLayout.Packed)).remember();
    expect(
      packedBubbleMorph(part(PackedBubbleLayout.Grouped, '99')).from(CHART_FALLBACK),
    ).toBeUndefined();
    expect(lastLayout(morphKey(part(PackedBubbleLayout.Packed)))).toBe(PackedBubbleLayout.Packed);
  });

  it('keeps the settled layout until another is recorded', () => {
    rememberLayout('k', PackedBubbleLayout.Grouped);
    expect(lastLayout('k')).toBe(PackedBubbleLayout.Grouped);
    rememberLayout('k', PackedBubbleLayout.Beeswarm);
    expect(lastLayout('k')).toBe(PackedBubbleLayout.Beeswarm);
  });
});
