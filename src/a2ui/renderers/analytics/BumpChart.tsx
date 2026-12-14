import { useMemo } from 'react';
import { BumpChartPart } from '../../../renderer/components/moreChartParts';
import { ComponentType, type BumpChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const categories = props.categories as BumpChartComponent['categories'] | undefined;
  const series = props.series as BumpChartComponent['series'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<BumpChartComponent>(
    () => ({
      id,
      type: ComponentType.BumpChart,
      title: String(props.title ?? ''),
      categories: categories ?? [],
      series: series ?? [],
    }),
    [id, props.title, categories, series],
  );
  return <BumpChartPart part={part} testId={testIdOf(id)} />;
};
