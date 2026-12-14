import { useMemo } from 'react';
import { ScatterChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type ScatterChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const points = props.points as ScatterChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<ScatterChartComponent>(
    () => ({
      id,
      type: ComponentType.ScatterChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      ...(props.xLabel === undefined ? {} : { xLabel: String(props.xLabel) }),
      ...(props.yLabel === undefined ? {} : { yLabel: String(props.yLabel) }),
      points: points ?? [],
    }),
    [id, props.title, props.unit, props.xLabel, props.yLabel, points],
  );
  return <ScatterChartPart part={part} testId={testIdOf(id)} />;
};
