import { useMemo } from 'react';
import { RadarChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type RadarChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const axes = props.axes as RadarChartComponent['axes'] | undefined;
  const profiles = props.profiles as RadarChartComponent['profiles'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<RadarChartComponent>(
    () => ({
      id,
      type: ComponentType.RadarChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      axes: axes ?? [],
      profiles: profiles ?? [],
    }),
    [id, props.title, props.unit, axes, profiles],
  );
  return <RadarChartPart part={part} testId={testIdOf(id)} />;
};
