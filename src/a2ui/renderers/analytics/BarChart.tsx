import { useMemo } from 'react';
import { BarChartPart } from '../../../renderer/components/surfaceParts';
import { ComponentType, type Bar, type BarOrientation } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const bars = props.bars as Bar[] | undefined;
  const orientation = props.orientation as BarOrientation | undefined;
  const drillEvent = props.drillEvent;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.BarChart as const,
      title: String(props.title ?? ''),
      unit: String(props.unit ?? ''),
      bars: bars ?? [],
      ...(orientation ? { orientation } : {}),
    }),
    [id, props.title, props.unit, bars, orientation],
  );
  // A click sends one A2UI event: the literal event name and only the bar's drill id. The app decides
  // what an id means, from its own list.
  const onDrill = useMemo(
    () =>
      drillEvent
        ? (bar: Bar) =>
            void context.dispatchAction({
              event: { name: drillEvent, context: { question: bar.drill } },
            })
        : undefined,
    [drillEvent, context],
  );
  return part.bars.length > 0 ? (
    <BarChartPart
      part={part}
      testId={testIdOf(id)}
      onDrill={onDrill}
      drillHint={props.drillHint === undefined ? undefined : String(props.drillHint)}
    />
  ) : null;
};
