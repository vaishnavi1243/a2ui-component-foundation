import { useMemo } from 'react';
import { GaugeChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type GaugeChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const target = props.target as GaugeChartComponent['target'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<GaugeChartComponent>(
    () => ({
      id,
      type: ComponentType.GaugeChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      value: String(props.value ?? ''),
      max: String(props.max ?? ''),
      ...(props.min === undefined ? {} : { min: String(props.min) }),
      ...(target ? { target } : {}),
    }),
    [id, props.title, props.unit, props.value, props.max, props.min, target],
  );
  return <GaugeChartPart part={part} testId={testIdOf(id)} />;
};
