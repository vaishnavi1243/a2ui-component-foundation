import { useMemo } from 'react';
import { BubbleChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type BubbleChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const points = props.points as BubbleChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BubbleChartComponent>(
    () => ({
      id,
      type: ComponentType.BubbleChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      xLabel: String(props.xLabel ?? ''),
      yLabel: String(props.yLabel ?? ''),
      sizeLabel: String(props.sizeLabel ?? ''),
      points: points ?? [],
    }),
    [id, props.title, props.unit, props.xLabel, props.yLabel, props.sizeLabel, points],
  );
  return <BubbleChartPart part={part} testId={testIdOf(id)} />;
};
