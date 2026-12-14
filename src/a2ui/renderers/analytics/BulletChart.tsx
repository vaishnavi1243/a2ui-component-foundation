import { useMemo } from 'react';
import { BulletChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type BulletChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const rows = props.rows as BulletChartComponent['rows'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BulletChartComponent>(
    () => ({
      id,
      type: ComponentType.BulletChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      rows: rows ?? [],
    }),
    [id, props.title, props.unit, rows],
  );
  return <BulletChartPart part={part} testId={testIdOf(id)} />;
};
