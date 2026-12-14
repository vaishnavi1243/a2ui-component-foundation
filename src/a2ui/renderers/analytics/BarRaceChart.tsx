import { useMemo } from 'react';
import { BarRaceChartPart } from '../../../renderer/components/interactiveChartParts';
import { ComponentType, type BarRaceChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const frames = props.frames as BarRaceChartComponent['frames'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BarRaceChartComponent>(
    () => ({
      id,
      type: ComponentType.BarRaceChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      frames: frames ?? [],
    }),
    [id, props.title, props.unit, frames],
  );
  return <BarRaceChartPart part={part} testId={testIdOf(id)} />;
};
