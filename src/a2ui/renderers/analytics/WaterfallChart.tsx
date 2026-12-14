import { useMemo } from 'react';
import { WaterfallChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type WaterfallChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const steps = props.steps as WaterfallChartComponent['steps'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<WaterfallChartComponent>(
    () => ({
      id,
      type: ComponentType.WaterfallChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      steps: steps ?? [],
    }),
    [id, props.title, props.unit, steps],
  );
  return <WaterfallChartPart part={part} testId={testIdOf(id)} />;
};
