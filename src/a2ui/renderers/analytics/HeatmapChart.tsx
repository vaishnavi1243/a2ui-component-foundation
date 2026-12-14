import { useMemo } from 'react';
import { HeatmapChartPart } from '../../../renderer/components/chartParts';
import { ComponentType, type HeatmapChartComponent } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const cells = props.cells as HeatmapChartComponent['cells'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<HeatmapChartComponent>(
    () => ({
      id,
      type: ComponentType.HeatmapChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      cells: cells ?? [],
    }),
    [id, props.title, props.unit, cells],
  );
  return <HeatmapChartPart part={part} testId={testIdOf(id)} />;
};
