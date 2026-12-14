import { useMemo } from 'react';
import { LineChartPart } from '../../../renderer/components/surfaceParts';
import { ComponentType, type LineTarget, type LineSeries } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const categories = props.categories as string[] | undefined;
  const series = props.series as LineSeries[] | undefined;
  const target = props.target as LineTarget | undefined;
  const drills = props.drills as Array<string | null> | undefined;
  const drillEvent = props.drillEvent;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.LineChart as const,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      categories: categories ?? [],
      series: series ?? [],
      ...(target ? { target } : {}),
      ...(drills ? { drills } : {}),
    }),
    [id, props.title, props.unit, categories, series, target, drills],
  );
  // A click sends one A2UI event: the literal event name and only the point's step id.
  const onDrill = useMemo(
    () =>
      drillEvent
        ? (drill: string) =>
            void context.dispatchAction({
              event: { name: drillEvent, context: { question: drill } },
            })
        : undefined,
    [drillEvent, context],
  );
  return part.series.length > 0 ? (
    <LineChartPart
      part={part}
      testId={testIdOf(id)}
      onDrill={onDrill}
      drillHint={props.drillHint === undefined ? undefined : String(props.drillHint)}
    />
  ) : null;
};
