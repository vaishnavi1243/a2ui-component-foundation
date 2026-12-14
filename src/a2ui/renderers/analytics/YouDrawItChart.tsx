import { useMemo } from 'react';
import { YouDrawItChartPart } from '../../../renderer/components/interactiveChartParts';
import { ComponentType, type YouDrawItChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

/** `revealFrom` is a literal whole number in the surface, never a path; the points are held back by the part until the viewer reveals them. */
export const render: Render = ({ props, context }) => {
  const categories = props.categories as YouDrawItChartComponent['categories'] | undefined;
  const points = props.points as YouDrawItChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<YouDrawItChartComponent>(
    () => ({
      id,
      type: ComponentType.YouDrawItChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      seriesName: String(props.seriesName ?? ''),
      categories: categories ?? [],
      points: points ?? [],
      revealFrom: Number(props.revealFrom ?? 1),
    }),
    [id, props.title, props.unit, props.seriesName, categories, points, props.revealFrom],
  );
  return <YouDrawItChartPart part={part} testId={testIdOf(id)} />;
};
