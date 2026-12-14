import { PackedBubbleLayout, type PackedBubblePoint } from '../types';

/** The virtual canvas the layout is drawn on; the chart scales it to its box. */
export const CANVAS_WIDTH = 720;
export const CANVAS_HEIGHT = 320;

const PADDING = 12;
const GROUP_LABEL_HEIGHT = 26;
const AXIS_HEIGHT = 56;
const BUBBLE_GAP = 2;
const MAX_RADIUS = 60;
const MIN_RADIUS = 3;
const GROUP_GAP = 24;
const SPIRAL_STEP = 0.35;
const GOLDEN_ANGLE = 2.399963229728653;
const MAX_SPIRAL_STEPS = 40000;
const BEESWARM_SHRINK = 0.85;
const BEESWARM_MAX_ROUNDS = 12;
const TICK_COUNT = 5;

/** One bubble placed on the canvas; `index` is its position in the given points. */
export interface PlacedBubble {
  index: number;
  x: number;
  y: number;
  radius: number;
  group: string;
}

/** A piece of text drawn on the canvas: a group name, an axis tick or the axis title. */
export interface CanvasLabel {
  x: number;
  y: number;
  text: string;
  align: 'center' | 'left';
}

export interface PackedBubbleLayoutResult {
  bubbles: PlacedBubble[];
  labels: CanvasLabel[];
  /** Group names in first-seen order: the colour order of the series. */
  groups: string[];
}

interface Circle {
  x: number;
  y: number;
  radius: number;
}

const sizeOf = (point: PackedBubblePoint): number => {
  const parsed = Number(point.size);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
};

/** Radii whose AREA follows the size, relative to the largest; layout geometry only. */
const radiiOf = (points: PackedBubblePoint[], largest: number, maxRadius: number): number[] =>
  points.map((point) => {
    const size = sizeOf(point);
    if (largest <= 0 || size <= 0) return MIN_RADIUS;
    return Math.max(MIN_RADIUS, Math.sqrt(size / largest) * maxRadius);
  });

const overlaps = (candidate: Circle, placed: Circle[]): boolean =>
  placed.some(
    (other) =>
      Math.hypot(candidate.x - other.x, candidate.y - other.y) <
      candidate.radius + other.radius + BUBBLE_GAP,
  );

/**
 * Packs circles around the origin: the biggest first, each one at the first free spot along a spiral out
 * from the middle. Deterministic, so the same data always gives the same picture.
 */
const packCircles = (radii: number[]): Circle[] => {
  const order = radii.map((_, index) => index).sort((a, b) => (radii[b] ?? 0) - (radii[a] ?? 0));
  const placed: Circle[] = [];
  const result: Circle[] = radii.map((radius) => ({ x: 0, y: 0, radius }));
  for (const index of order) {
    const radius = radii[index] ?? MIN_RADIUS;
    let spot: Circle = { x: 0, y: 0, radius };
    for (let step = 0; step < MAX_SPIRAL_STEPS && overlaps(spot, placed); step += 1) {
      const distance = SPIRAL_STEP * Math.sqrt(step) * Math.max(radius, MIN_RADIUS);
      spot = {
        x: distance * Math.cos(step * GOLDEN_ANGLE),
        y: distance * Math.sin(step * GOLDEN_ANGLE),
        radius,
      };
    }
    placed.push(spot);
    result[index] = spot;
  }
  return result;
};

const boundsOf = (circles: Circle[]) => {
  const left = Math.min(...circles.map((c) => c.x - c.radius));
  const right = Math.max(...circles.map((c) => c.x + c.radius));
  const top = Math.min(...circles.map((c) => c.y - c.radius));
  const bottom = Math.max(...circles.map((c) => c.y + c.radius));
  return { left, right, top, bottom, width: right - left, height: bottom - top };
};

const groupsOf = (points: PackedBubblePoint[]): string[] => [
  ...new Set(points.map((point) => point.group)),
];

/** One cluster, centred on the canvas and scaled to fill it. */
const layoutPacked = (points: PackedBubblePoint[], radii: number[]): PackedBubbleLayoutResult => {
  const circles = packCircles(radii);
  const box = boundsOf(circles);
  const scale = Math.min(
    (CANVAS_WIDTH - 2 * PADDING) / box.width,
    (CANVAS_HEIGHT - 2 * PADDING) / box.height,
  );
  const offsetX = CANVAS_WIDTH / 2 - ((box.left + box.right) / 2) * scale;
  const offsetY = CANVAS_HEIGHT / 2 - ((box.top + box.bottom) / 2) * scale;
  return {
    bubbles: circles.map((circle, index) => ({
      index,
      x: circle.x * scale + offsetX,
      y: circle.y * scale + offsetY,
      radius: circle.radius * scale,
      group: points[index]?.group ?? '',
    })),
    labels: [],
    groups: groupsOf(points),
  };
};

/** One cluster per group in a row, each named underneath, the whole scaled to fill the canvas. */
const layoutGrouped = (points: PackedBubblePoint[], radii: number[]): PackedBubbleLayoutResult => {
  const groups = groupsOf(points);
  const clusters = groups.map((group) => {
    const members = points
      .map((point, index) => ({ point, index }))
      .filter(({ point }) => point.group === group);
    const circles = packCircles(members.map(({ index }) => radii[index] ?? MIN_RADIUS));
    return { group, members, circles, box: boundsOf(circles) };
  });
  const rowWidth =
    clusters.reduce((total, c) => total + c.box.width, 0) +
    GROUP_GAP * Math.max(0, clusters.length - 1);
  const rowHeight = Math.max(...clusters.map((c) => c.box.height));
  const scale = Math.min(
    (CANVAS_WIDTH - 2 * PADDING) / rowWidth,
    (CANVAS_HEIGHT - 2 * PADDING - GROUP_LABEL_HEIGHT) / rowHeight,
  );
  const placedWidth = rowWidth * scale;
  let cursor = (CANVAS_WIDTH - placedWidth) / 2;
  const centreY = (CANVAS_HEIGHT - GROUP_LABEL_HEIGHT) / 2;
  const bubbles: PlacedBubble[] = [];
  const labels: CanvasLabel[] = [];
  for (const cluster of clusters) {
    const centreX = cursor + (cluster.box.width * scale) / 2;
    const midX = (cluster.box.left + cluster.box.right) / 2;
    const midY = (cluster.box.top + cluster.box.bottom) / 2;
    cluster.members.forEach(({ index }, at) => {
      const circle = cluster.circles[at];
      if (!circle) return;
      bubbles.push({
        index,
        x: centreX + (circle.x - midX) * scale,
        y: centreY + (circle.y - midY) * scale,
        radius: circle.radius * scale,
        group: cluster.group,
      });
    });
    labels.push({ x: centreX, y: CANVAS_HEIGHT - PADDING, text: cluster.group, align: 'center' });
    cursor += (cluster.box.width + GROUP_GAP) * scale;
  }
  return { bubbles: bubbles.sort((a, b) => a.index - b.index), labels, groups };
};

/** A step of 1, 2 or 5 times a power of ten that gives about `count` intervals over `span`. */
const niceStep = (span: number, count: number): number => {
  const raw = span / count;
  const power = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / power;
  if (fraction <= 1) return power;
  if (fraction <= 2) return 2 * power;
  if (fraction <= 5) return 5 * power;
  return 10 * power;
};

/** Axis ticks over [low, high], rounded so floating-point noise never reaches a label. */
export const axisTicks = (low: number, high: number): number[] => {
  if (!(high > low)) return [low];
  const step = niceStep(high - low, TICK_COUNT);
  const ticks: number[] = [];
  for (let tick = Math.ceil(low / step) * step; tick <= high + step * 1e-9; tick += step) {
    ticks.push(Number(tick.toPrecision(12)));
  }
  return ticks;
};

/**
 * Spreads the bubbles along a horizontal axis of the `value` measure; bubbles that would overlap are moved
 * up or down to the nearest free spot (a beeswarm). If the swarm is too tall the bubbles shrink and it is
 * redone, so everything stays on the canvas.
 */
const layoutBeeswarm = (
  points: PackedBubblePoint[],
  largest: number,
  valueLabel: string,
): PackedBubbleLayoutResult => {
  const values = points.map((point) => {
    const parsed = Number(point.value);
    return Number.isFinite(parsed) ? parsed : 0;
  });
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = high > low ? high - low : 1;
  const left = PADDING + MAX_RADIUS / 2;
  const right = CANVAS_WIDTH - PADDING - MAX_RADIUS / 2;
  const xOf = (value: number) => left + ((value - low) / span) * (right - left);
  const centreY = (CANVAS_HEIGHT - AXIS_HEIGHT) / 2;
  const halfHeight = centreY - PADDING;
  let maxRadius = MAX_RADIUS / 2;
  let placed: PlacedBubble[] = [];
  for (let round = 0; round < BEESWARM_MAX_ROUNDS; round += 1) {
    const radii = radiiOf(points, largest, maxRadius);
    const circles: Circle[] = [];
    const at: PlacedBubble[] = [];
    let fits = true;
    const order = values
      .map((_, index) => index)
      .sort((a, b) => (values[a] ?? 0) - (values[b] ?? 0));
    for (const index of order) {
      const radius = radii[index] ?? MIN_RADIUS;
      const x = xOf(values[index] ?? 0);
      const offsets = [
        0,
        ...circles.flatMap((other) => {
          const dx = x - other.x;
          const reach = radius + other.radius + BUBBLE_GAP;
          if (Math.abs(dx) >= reach) return [];
          const dy = Math.sqrt(reach * reach - dx * dx);
          return [other.y - centreY + dy, other.y - centreY - dy];
        }),
      ].sort((a, b) => Math.abs(a) - Math.abs(b));
      const spot = offsets
        .map((dy) => ({ x, y: centreY + dy, radius }))
        .find((c) => !overlaps(c, circles));
      if (!spot || Math.abs(spot.y - centreY) + radius > halfHeight) fits = false;
      const chosen = spot ?? { x, y: centreY, radius };
      circles.push(chosen);
      at.push({ index, x: chosen.x, y: chosen.y, radius, group: points[index]?.group ?? '' });
    }
    placed = at.sort((a, b) => a.index - b.index);
    if (fits) break;
    maxRadius *= BEESWARM_SHRINK;
  }
  const axisY = CANVAS_HEIGHT - AXIS_HEIGHT + 14;
  const labels: CanvasLabel[] = [
    ...axisTicks(low, high).map((tick) => ({
      x: xOf(tick),
      y: axisY,
      text: String(tick),
      align: 'center' as const,
    })),
    { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - PADDING, text: valueLabel, align: 'center' as const },
  ];
  return { bubbles: placed, labels, groups: groupsOf(points) };
};

/** Places every bubble for the chosen layout on the virtual canvas. Positions and radii are geometry only. */
export const layoutPackedBubbles = (
  points: PackedBubblePoint[],
  layout: PackedBubbleLayout,
  valueLabel: string,
): PackedBubbleLayoutResult => {
  if (points.length === 0) return { bubbles: [], labels: [], groups: [] };
  const largest = points.reduce((most, point) => Math.max(most, sizeOf(point)), 0);
  if (layout === PackedBubbleLayout.Beeswarm) return layoutBeeswarm(points, largest, valueLabel);
  const radii = radiiOf(points, largest, MAX_RADIUS);
  return layout === PackedBubbleLayout.Grouped
    ? layoutGrouped(points, radii)
    : layoutPacked(points, radii);
};
