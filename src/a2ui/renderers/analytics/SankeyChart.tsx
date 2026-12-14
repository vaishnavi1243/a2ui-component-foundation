import { useMemo } from 'react';
import { SankeyChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type SankeyChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const nodes = props.nodes as SankeyChartComponent['nodes'] | undefined;
  const links = props.links as SankeyChartComponent['links'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<SankeyChartComponent>(
    () => ({
      id,
      type: ComponentType.SankeyChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
      links: links ?? [],
    }),
    [id, props.title, props.unit, nodes, links],
  );
  return <SankeyChartPart part={part} testId={testIdOf(id)} />;
};
