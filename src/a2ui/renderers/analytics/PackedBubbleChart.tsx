import { useMemo } from 'react';
import { PackedBubbleChartPart } from '../../../renderer/components/moreChartParts';
import {
  ComponentType,
  type PackedBubbleChartComponent,
  PackedBubbleLayout,
} from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const points = props.points as PackedBubbleChartComponent['points'] | undefined;
  const id = context.componentModel.id;
  const part = useMemo<PackedBubbleChartComponent>(
    () => ({
      id,
      type: ComponentType.PackedBubbleChart,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      layout: (props.layout as PackedBubbleLayout | undefined) ?? PackedBubbleLayout.Packed,
      sizeLabel: String(props.sizeLabel ?? ''),
      groupLabel: String(props.groupLabel ?? ''),
      valueLabel: String(props.valueLabel ?? ''),
      points: points ?? [],
    }),
    [
      id,
      props.title,
      props.unit,
      props.layout,
      props.sizeLabel,
      props.groupLabel,
      props.valueLabel,
      points,
    ],
  );
  return <PackedBubbleChartPart part={part} testId={testIdOf(id)} />;
};
