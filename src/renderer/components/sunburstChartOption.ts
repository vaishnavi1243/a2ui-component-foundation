import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { SunburstChartComponent, SunburstNode } from '../types';

export interface SunburstTile {
  name: string;
  value: number;
  given: string;
  children?: SunburstTile[];
}

const tileOf = (node: SunburstNode): SunburstTile => ({
  name: node.label,
  value: Number(node.value),
  given: node.value,
});

/**
 * Restructures the flat node list into a tree, in list order. A null parent, or a parent that no
 * node declares, makes a root, so no node is dropped. Pure restructuring: no value is summed.
 */
export const sunburstTree = (nodes: SunburstNode[]): SunburstTile[] => {
  const tiles = new Map<string, SunburstTile>();
  for (const node of nodes) tiles.set(node.id, tileOf(node));
  const roots: SunburstTile[] = [];
  for (const node of nodes) {
    const tile = tiles.get(node.id);
    if (!tile) continue;
    const parent = node.parent === null ? undefined : tiles.get(node.parent);
    if (!parent || parent === tile) {
      roots.push(tile);
      continue;
    }
    parent.children = [...(parent.children ?? []), tile];
  }
  return roots;
};

/** Ring styling: the inner rings carry labels; the outermost leaves are read by tooltip and table. */
const LEVELS = [
  {},
  { r0: '0%', r: '14%', label: { rotate: 0 } },
  { r0: '14%', r: '38%', label: { rotate: 0 } },
  { r0: '38%', r: '64%', label: { rotate: 'tangential' } },
  { r0: '64%', r: '90%', label: { show: false } },
];

/**
 * The fixed ECharts option for a catalogue SunburstChart. Parsed values size the arcs only; the
 * tooltip prints the given strings.
 */
export const sunburstChartOption = (part: SunburstChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  tooltip: {
    trigger: 'item',
    formatter: (item: { name: string; data: SunburstTile }) =>
      `${item.name}: ${item.data.given} ${part.unit}`,
  },
  series: [
    {
      type: 'sunburst',
      radius: [0, '90%'],
      sort: null,
      nodeClick: false,
      emphasis: { focus: 'ancestor' },
      label: { rotate: 'tangential', minAngle: 12 },
      levels: LEVELS,
      data: sunburstTree(part.nodes),
    },
  ],
});
