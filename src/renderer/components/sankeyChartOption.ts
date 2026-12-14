import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { SankeyChartComponent } from '../types';

const NODE_WIDTH = 14;
const NODE_GAP = 10;
const LABEL_FONT_SIZE = 11;

/** The display label of a node id; an id no node declares is shown as it is. */
export const sankeyLabelOf = (part: SankeyChartComponent, id: string): string =>
  part.nodes.find((node) => node.id === id)?.label ?? id;

/**
 * The fixed ECharts option for a catalogue SankeyChart. Nodes are keyed by id and labelled by their
 * label; parsed link values set the band widths only, and the tooltip prints the given strings.
 */
export const sankeyChartOption = (part: SankeyChartComponent): EChartsCoreOption => ({
  ...chartMotion(),
  tooltip: {
    trigger: 'item',
    formatter: (item: { dataType: string; name: string; dataIndex: number }) => {
      if (item.dataType !== 'edge') return sankeyLabelOf(part, item.name);
      const link = part.links[item.dataIndex];
      if (!link) return '';
      return `${sankeyLabelOf(part, link.source)} → ${sankeyLabelOf(part, link.target)}: ${link.value} ${part.unit}`;
    },
  },
  series: [
    {
      type: 'sankey',
      nodeWidth: NODE_WIDTH,
      nodeGap: NODE_GAP,
      draggable: false,
      emphasis: { focus: 'adjacency' },
      lineStyle: { color: 'gradient', curveness: 0.5 },
      label: {
        fontSize: LABEL_FONT_SIZE,
        formatter: (item: { name: string }) => sankeyLabelOf(part, item.name),
      },
      data: part.nodes.map((node) => ({ name: node.id })),
      links: part.links.map((link) => ({
        source: link.source,
        target: link.target,
        value: Number(link.value),
      })),
    },
  ],
});
