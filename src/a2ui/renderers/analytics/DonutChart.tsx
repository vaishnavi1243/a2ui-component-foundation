import { useMemo } from 'react';
import { DonutChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type DonutChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

/** A figure chart whose catalogue props map one to one onto its display part (no figure is recomputed). */
export const render: Render = ({ props, context }) => {
  const slices = props.slices as DonutChartComponent['slices'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<DonutChartComponent>(
    () => ({
      id,
      type: ComponentType.DonutChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      slices: slices ?? [],
    }),
    [id, props.title, props.unit, slices],
  );
  return <DonutChartPart part={part} testId={testIdOf(id)} />;
};
