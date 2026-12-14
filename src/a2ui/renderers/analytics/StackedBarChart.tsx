import { useMemo } from 'react';
import { StackedBarChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type StackedBarChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const categories = props.categories as StackedBarChartComponent['categories'] | undefined;
  const series = props.series as StackedBarChartComponent['series'] | undefined;
  const orientation = props.orientation as StackedBarChartComponent['orientation'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<StackedBarChartComponent>(
    () => ({
      id,
      type: ComponentType.StackedBarChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      categories: categories ?? [],
      series: series ?? [],
      ...(orientation ? { orientation } : {}),
    }),
    [id, props.title, props.unit, categories, series, orientation],
  );
  return <StackedBarChartPart part={part} testId={testIdOf(id)} />;
};
