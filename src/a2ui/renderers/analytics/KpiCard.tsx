import { useMemo } from 'react';
import { KpiCardPart } from '../../../renderer/components/surfaceParts';
import { ComponentType, type KpiDelta, type KpiHighlight } from '../../../renderer/types';
import { actionRowStyles } from '../../styles';
import { type Render, testIdOf } from '../shared';

export const render: Render = ({ props, context, buildChild }) => {
  const highlights = props.highlights as KpiHighlight[] | undefined;
  const delta = props.delta as KpiDelta | undefined;
  const id = context.componentModel.id;
  const part = useMemo(
    () => ({
      id,
      type: ComponentType.KpiCard as const,
      title: String(props.title ?? ''),
      subtitle: String(props.subtitle ?? ''),
      status: 'CALCULATED' as const,
      highlights: highlights ?? [],
      ...(delta ? { delta } : {}),
    }),
    [id, props.title, props.subtitle, highlights, delta],
  );
  const actionIds = (props.actions ?? []) as string[];
  return (
    <KpiCardPart part={part} testId={testIdOf(id)}>
      {actionIds.length > 0 && (
        <div className={actionRowStyles} data-testid={`${testIdOf(id)}-actions`}>
          {actionIds.map((childId) => (
            <span key={childId}>{buildChild(childId)}</span>
          ))}
        </div>
      )}
    </KpiCardPart>
  );
};
