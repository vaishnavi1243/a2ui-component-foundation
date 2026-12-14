import { useMemo } from 'react';
import { FlourishChartPart } from '../../../renderer/flourish/FlourishChartPart';
import { ComponentType, type FlourishTemplate } from '../../../renderer/types';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context }) => {
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.FlourishChart as const,
      title: String(props.title ?? ''),
      ...(props.description === undefined ? {} : { description: String(props.description) }),
      visualizationId: String(props.visualizationId ?? ''),
      template: props.template as FlourishTemplate,
    }),
    [id, props.title, props.description, props.visualizationId, props.template],
  );
  return <FlourishChartPart part={part} testId={testIdOf(id)} />;
};
