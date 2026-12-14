import { describe, expect, it } from 'vitest';
import { PackedBubbleLayout, type PackedBubblePoint } from '../types';
import { axisTicks, CANVAS_HEIGHT, CANVAS_WIDTH, layoutPackedBubbles } from './packedBubbleLayout';

const point = (label: string, size: string, group: string, value: string): PackedBubblePoint => ({
  label,
  size,
  group,
  value,
});

const points: PackedBubblePoint[] = [
  point('A', '400', 'North', '10'),
  point('B', '100', 'North', '40'),
  point('C', '250', 'South', '90'),
  point('D', '50', 'South', '60'),
  point('E', '10', 'West', '25'),
];

const touching = (
  a: { x: number; y: number; radius: number },
  b: { x: number; y: number; radius: number },
) => Math.hypot(a.x - b.x, a.y - b.y) < a.radius + b.radius - 1e-6;

describe('layoutPackedBubbles', () => {
  for (const layout of [
    PackedBubbleLayout.Packed,
    PackedBubbleLayout.Grouped,
    PackedBubbleLayout.Beeswarm,
  ]) {
    it(`${layout}: places every bubble once, inside the canvas, with no overlap`, () => {
      const result = layoutPackedBubbles(points, layout, 'Margin');
      expect(result.bubbles.map((bubble) => bubble.index)).toEqual([0, 1, 2, 3, 4]);
      for (const bubble of result.bubbles) {
        expect(bubble.x - bubble.radius).toBeGreaterThanOrEqual(-1e-6);
        expect(bubble.x + bubble.radius).toBeLessThanOrEqual(CANVAS_WIDTH + 1e-6);
        expect(bubble.y - bubble.radius).toBeGreaterThanOrEqual(-1e-6);
        expect(bubble.y + bubble.radius).toBeLessThanOrEqual(CANVAS_HEIGHT + 1e-6);
      }
      result.bubbles.forEach((first, at) =>
        result.bubbles
          .slice(at + 1)
          .forEach((second) => expect(touching(first, second)).toBe(false)),
      );
    });
  }

  it('gives a bigger size a bigger bubble, by area', () => {
    const { bubbles } = layoutPackedBubbles(points, PackedBubbleLayout.Packed, '');
    const [big, small] = [bubbles[0], bubbles[1]];
    expect(big && small && big.radius > small.radius).toBe(true);
    expect(big && small && Math.round((big.radius / small.radius) ** 2)).toBe(4);
  });

  it('is deterministic', () => {
    expect(layoutPackedBubbles(points, PackedBubbleLayout.Packed, '')).toEqual(
      layoutPackedBubbles(points, PackedBubbleLayout.Packed, ''),
    );
  });

  it('lists groups in first-seen order and names each one under its cluster when grouped', () => {
    const result = layoutPackedBubbles(points, PackedBubbleLayout.Grouped, '');
    expect(result.groups).toEqual(['North', 'South', 'West']);
    expect(result.labels.map((label) => label.text)).toEqual(['North', 'South', 'West']);
  });

  it('puts a higher value further right on the beeswarm axis and labels the axis', () => {
    const result = layoutPackedBubbles(points, PackedBubbleLayout.Beeswarm, 'Margin (%)');
    const byLabel = Object.fromEntries(
      result.bubbles.map((bubble) => [points[bubble.index]?.label, bubble.x]),
    );
    expect(byLabel.A).toBeLessThan(byLabel.E ?? 0);
    expect(byLabel.E).toBeLessThan(byLabel.B ?? 0);
    expect(byLabel.B).toBeLessThan(byLabel.D ?? 0);
    expect(byLabel.D).toBeLessThan(byLabel.C ?? 0);
    expect(result.labels.at(-1)?.text).toBe('Margin (%)');
  });

  it('copes with no points, equal sizes, a zero size and a non-numeric value', () => {
    expect(layoutPackedBubbles([], PackedBubbleLayout.Packed, '')).toEqual({
      bubbles: [],
      labels: [],
      groups: [],
    });
    const odd = [point('A', '5', 'g', 'x'), point('B', '5', 'g', '3'), point('C', '0', 'g', '3')];
    for (const layout of [
      PackedBubbleLayout.Packed,
      PackedBubbleLayout.Grouped,
      PackedBubbleLayout.Beeswarm,
    ]) {
      const result = layoutPackedBubbles(odd, layout, '');
      expect(result.bubbles).toHaveLength(3);
      for (const bubble of result.bubbles)
        expect(Number.isFinite(bubble.x + bubble.y + bubble.radius)).toBe(true);
    }
  });

  it('keeps a crowded swarm on the canvas by shrinking the bubbles', () => {
    const crowd = Array.from({ length: 60 }, (_, at) =>
      point(`P${at}`, String(100 + at), 'g', String(at % 3)),
    );
    const { bubbles } = layoutPackedBubbles(crowd, PackedBubbleLayout.Beeswarm, '');
    expect(bubbles).toHaveLength(60);
    for (const bubble of bubbles)
      expect(bubble.y + bubble.radius).toBeLessThanOrEqual(CANVAS_HEIGHT);
  });
});

describe('axisTicks', () => {
  it('gives round ticks with no floating-point noise', () => {
    expect(axisTicks(0, 100)).toEqual([0, 20, 40, 60, 80, 100]);
    expect(axisTicks(0.1, 0.4).every((tick) => String(tick).length < 6)).toBe(true);
  });

  it('gives one tick for a flat range', () => {
    expect(axisTicks(5, 5)).toEqual([5]);
  });
});
