import { useMemo } from 'react';
import { SunburstChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type SunburstChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const nodes = props.nodes as SunburstChartComponent['nodes'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<SunburstChartComponent>(
    () => ({
      id,
      type: ComponentType.SunburstChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      nodes: nodes ?? [],
    }),
    [id, props.title, props.unit, nodes],
  );
  return <SunburstChartPart part={part} testId={testIdOf(id)} />;
};
