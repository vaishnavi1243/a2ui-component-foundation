import { useMemo } from 'react';
import { PictogramChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type PictogramChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const rows = props.rows as PictogramChartComponent['rows'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<PictogramChartComponent>(
    () => ({
      id,
      type: ComponentType.PictogramChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      perIcon: String(props.perIcon ?? ''),
      rows: rows ?? [],
    }),
    [id, props.title, props.unit, props.perIcon, rows],
  );
  return <PictogramChartPart part={part} testId={testIdOf(id)} />;
};
