import { useMemo } from 'react';
import { TreemapChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type TreemapChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const nodes = props.nodes as TreemapChartComponent['nodes'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<TreemapChartComponent>(
    () => ({
      id,
      type: ComponentType.TreemapChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
    }),
    [id, props.title, props.unit, nodes],
  );
  return <TreemapChartPart part={part} testId={testIdOf(id)} />;
};
