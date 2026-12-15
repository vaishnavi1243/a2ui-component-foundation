import { useMemo } from 'react';
import { OrgChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type OrgChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const people = props.people as OrgChartComponent['people'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<OrgChartComponent>(
    () => ({
      id,
      type: ComponentType.OrgChart,
      title: String(props.title ?? ''),
      people: people ?? [],
    }),
    [id, props.title, people],
  );
  return <OrgChartPart part={part} testId={testIdOf(id)} />;
};
