import { useMemo } from 'react';
import { ComponentType, type VegaLiteEncoding, type VegaLiteMark } from '../../../renderer/types';
import { VegaLiteChartPart } from '../../../renderer/vegaLite/VegaLiteChartPart';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const encoding = props.encoding as VegaLiteEncoding | undefined;
  const data = props.data as Array<Record<string, string>> | undefined;
  const mark = props.mark as VegaLiteMark | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () =>
      encoding && mark
        ? {
            id,
            type: ComponentType.VegaLiteChart as const,
            title: String(props.title ?? ''),
            ...(props.description === undefined ? {} : { description: String(props.description) }),
            unit: String(props.unit ?? ''),
            mark,
            encoding,
            data: data ?? [],
          }
        : null,
    [id, props.title, props.description, props.unit, mark, encoding, data],
  );
  // The part checks the description itself (mark, fields, exact decimals, bounded rows) and shows a note
  // for one it cannot draw; a description with no mark or encoding at all draws nothing.
  return part === null ? null : <VegaLiteChartPart part={part} testId={testIdOf(id)} />;
};
