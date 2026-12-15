import { chartMotion } from './chartMotion';
import type { EChartsCoreOption } from 'echarts/core';
import type { ChartTheme } from '../../theme/chartTheme/chartTheme';
import type { OrgChartComponent, OrgPerson } from '../types';

export interface OrgTile {
  name: string;
  role: string;
  label?: Record<string, unknown>;
  children?: OrgTile[];
}

/**
 * Restructures the flat list into a tree, in list order, colouring each level from the theme palette. A null parent,
 * or a parent that no person declares, makes a root, so nobody is dropped.
 */
export const orgTree = (people: OrgPerson[], palette: readonly string[] = []): OrgTile[] => {
  const tiles = new Map<string, OrgTile>();
  const depth = new Map<string, number>();
  const parents = new Map(people.map((person) => [person.id, person.parent]));
  const depthOf = (id: string, seen = new Set<string>()): number => {
    const known = depth.get(id);
    if (known !== undefined) return known;
    const parent = parents.get(id);
    const level =
      parent === null || parent === undefined || !parents.has(parent) || seen.has(parent)
        ? 0
        : depthOf(parent, new Set([...seen, id])) + 1;
    depth.set(id, level);
    return level;
  };
  for (const person of people) {
    const fill = palette.length > 0 ? palette[depthOf(person.id) % palette.length] : undefined;
    tiles.set(person.id, {
      name: person.name,
      role: person.role,
      ...(fill ? { label: { backgroundColor: fill, borderColor: fill } } : {}),
    });
  }
  const roots: OrgTile[] = [];
  for (const person of people) {
    const tile = tiles.get(person.id);
    if (!tile) continue;
    const parent = person.parent === null ? undefined : tiles.get(person.parent);
    if (!parent || parent === tile) {
      roots.push(tile);
      continue;
    }
    parent.children = [...(parent.children ?? []), tile];
  }
  return roots;
};

/**
 * The fixed ECharts option for a catalogue OrgChart: a top-down tree of boxes, each showing a name and a role,
 * coloured by level from the theme. Clicking a box folds or unfolds that person's team. Nothing is computed.
 */
export const orgChartOption = (part: OrgChartComponent, theme?: ChartTheme): EChartsCoreOption => {
  const onFill = theme ? { color: theme.labelOnFill } : {};
  const box = {
    show: true,
    position: 'inside',
    verticalAlign: 'middle',
    align: 'center',
    ...onFill,
    borderRadius: 6,
    padding: [6, 10],
    formatter: (item: { name: string; data: OrgTile }) =>
      `{name|${item.name}}\n{role|${item.data.role}}`,
    rich: {
      name: { fontWeight: 600, ...onFill, align: 'center' },
      role: { fontSize: 10, ...onFill, align: 'center', lineHeight: 14 },
    },
  };
  return {
    ...chartMotion(),
    tooltip: {
      trigger: 'item',
      formatter: (item: { name: string; data: OrgTile }) => `${item.name}, ${item.data.role}`,
    },
    series: [
      {
        type: 'tree',
        orient: 'TB',
        layout: 'orthogonal',
        edgeShape: 'polyline',
        top: '8%',
        bottom: '8%',
        left: '4%',
        right: '4%',
        symbol: 'none',
        roam: false,
        expandAndCollapse: true,
        initialTreeDepth: -1,
        lineStyle: { width: 1.5, ...(theme ? { color: theme.axisLine } : {}) },
        label: box,
        leaves: { label: box },
        emphasis: { focus: 'descendant' },
        data: orgTree(part.people, theme?.palette),
      },
    ],
  };
};
