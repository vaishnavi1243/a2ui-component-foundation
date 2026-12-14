import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { TreemapChartComponent, TreemapNode } from '../types';

const GROUP_BORDER = 2;
const GROUP_GAP = 2;

interface Tile {
  name: string;
  value?: number;
  given?: string;
  group?: string;
  children?: Tile[];
}

const leaf = (node: TreemapNode): Tile => ({
  name: node.label,
  value: Number(node.value),
  given: node.value,
  group: node.group,
});

/**
 * Tiles in first-seen order: a node with a group sits under that group's tile, others stand alone.
 * A group tile has no value of its own; the layout sums its children for geometry. Each leaf tile
 * names its group in its own label, so the grouping stays readable when the groups are not drawn.
 */
const tiles = (nodes: TreemapNode[]): Tile[] => {
  const result: Tile[] = [];
  const groups = new Map<string, Tile>();
  for (const node of nodes) {
    if (!node.group) {
      result.push(leaf(node));
      continue;
    }
    let group = groups.get(node.group);
    if (!group) {
      group = { name: node.group, children: [] };
      groups.set(node.group, group);
      result.push(group);
    }
    group.children?.push(leaf(node));
  }
  return result;
};

/**
 * The fixed ECharts option for a catalogue TreemapChart. Parsed values size the tiles only; tile
 * labels and tooltips print the given strings and no group total is computed.
 */
export const treemapChartOption = (part: TreemapChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  tooltip: {
    formatter: (item: { name: string; data: Tile }) =>
      item.data.given === undefined ? item.name : `${item.name}: ${item.data.given} ${part.unit}`,
  },
  series: [
    {
      type: 'treemap',
      roam: false,
      nodeClick: false,
      breadcrumb: { show: false },
      itemStyle: { borderWidth: GROUP_BORDER, gapWidth: GROUP_GAP, borderColor: 'transparent' },
      label: {
        show: true,
        formatter: (item: { name: string; data: Tile }) =>
          item.data.given === undefined
            ? item.name
            : `${item.data.group ? `${item.data.group} · ` : ''}${item.name}\n${item.data.given}`,
      },
      data: tiles(part.nodes),
    },
  ],
});
